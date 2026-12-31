"use client";

// 끝을 표시할까, 길이를 적을까 (NET-027): 쉼표로 이은 줄, 길이를 앞에 적은 줄, 토막마다 길이를 적은 줄을 읽는다.
// 주황은 경계를 알리는 것(쉼표, 따옴표, 길이), 파랑은 내용, 초록은 제대로 읽은 값, 빨강은 잘못 읽은 값이다.
import {
  Block,
  Cells,
  Device,
  Say,
  Wire,
  cellSpots,
  scene,
  type Cell,
  type StageView,
} from "@/components/stage";
import {
  CHUNKS,
  VALUES,
  cellsOf,
  describe,
  lengths,
  lineOf,
  scenarios,
  take,
  type ChunkState,
  type CommaState,
  type LengthState,
  type SplitState,
} from "./frames";

const shown = (c: string) => (c === " " ? "" : c);
const title = (
  id: string,
  spot: { x: number; w: number },
  y: number,
  text: string,
  v: StageView,
) => (
  <Say key={id} x={spot.x - spot.w / 2} y={y} text={text} size={v.pick(19, 13)} anchor="start" />
);

function drawComma(s: CommaState, v: StageView, ko: boolean) {
  const y = v.pick({ line: 176, out: 372 }, { line: 146, out: 306 });
  const line = [...lineOf(s)];
  const cell = {
    w: v.pick(36, 15.4),
    near: v.pick(4, 3),
    h: v.pick(62, 44),
    size: v.pick(25, 13.5),
  };
  let inside = false;
  const cells: Cell[] = line.map((c) => {
    const quote = c === '"';
    if (quote) inside = !inside;
    return { label: shown(c), tone: quote || (c === "," && !inside) ? "focus" : "active" };
  });
  const spots = cellSpots({ x: v.cx, ...cell, cells });
  const out = cellsOf(s);
  const good = out.length === VALUES.length;
  const box = v.pick(
    { unit: 15, pad: 44, near: 16, h: 78, size: 25 },
    { unit: 7.9, pad: 18, near: 8, h: 54, size: 13 },
  );
  const outs: Cell[] = out.map((text, i) => ({
    label: text.trim(),
    w: text.trim().length * box.unit + box.pad,
    tone: good ? "done" : i < 2 ? "done" : "danger",
    mono: true,
  }));
  const outSpots = cellSpots({ x: v.cx, w: 0, near: box.near, cells: outs });
  return (
    <>
      {title("line-name", spots[0], y.line - v.pick(52, 36), ko ? "적은 줄" : "the line", v)}
      <Cells key={`line-${s.quoted}`} id="char" x={v.cx} y={y.line} {...cell} cells={cells} />
      {s.read ? (
        <>
          <Wire
            key={`way-${s.quoted}`}
            from={{ x: v.cx, y: y.line + v.pick(44, 32) }}
            to={{ x: v.cx, y: y.out - v.pick(76, 52) }}
            arrow
            free
            tone={good ? "done" : "danger"}
            active
          />
          {title(
            "out-name",
            outSpots[0],
            y.out - v.pick(60, 41),
            ko ? `읽은 값 ${out.length}개` : `${out.length} values read`,
            v,
          )}
          <Cells
            key={`out-${s.quoted}`}
            id="out"
            x={v.cx}
            y={y.out}
            w={0}
            near={box.near}
            h={box.h}
            size={box.size}
            cells={outs}
          />
        </>
      ) : null}
    </>
  );
}

function drawLength(s: LengthState, v: StageView, ko: boolean) {
  const y = v.pick({ line: 176, out: 372 }, { line: 146, out: 306 });
  const sizes = lengths(s.wrong);
  const { values, rest } = take(s);
  const cell = {
    w: v.pick(36, 14.2),
    near: v.pick(4, 3),
    apart: v.pick(12, 7),
    h: v.pick(62, 44),
    size: v.pick(25, 12.5),
  };
  const cells: Cell[] = VALUES.flatMap((text, i) => {
    const done = i < s.taken;
    const now = i === s.taken - 1;
    return [
      {
        id: `size-${i}`,
        label: String(sizes[i]),
        w: v.pick(46, 23),
        group: i,
        tone: "focus" as const,
        lift: now,
      },
      ...[...text].map((c, k) => ({
        id: `char-${i}-${k}`,
        label: shown(c),
        group: i,
        tone: k >= sizes[i] ? ("danger" as const) : ("active" as const),
        lift: now && k < sizes[i],
        dim: !done && s.taken > 0,
      })),
    ];
  });
  const spots = cellSpots({ x: v.cx, ...cell, cells });
  const box = v.pick(
    { unit: 15, pad: 44, near: 16, h: 78, size: 25 },
    { unit: 7.9, pad: 18, near: 8, h: 54, size: 13 },
  );
  const outs: Cell[] = [
    ...VALUES.map((text, i) => ({
      id: `value-${i}`,
      w: text.length * box.unit + box.pad,
      label: values[i] ?? "",
      tone:
        i >= values.length
          ? ("ghost" as const)
          : s.wrong && i === 2
            ? ("danger" as const)
            : ("done" as const),
    })),
    ...(rest
      ? [
          {
            id: "rest",
            w: box.unit + box.pad + v.pick(10, 14),
            label: rest,
            tone: "danger" as const,
            lift: true,
          },
        ]
      : []),
  ];
  const outSpots = cellSpots({ x: v.cx, w: 0, near: box.near, cells: outs });
  return (
    <>
      {title("line-name", spots[0], y.line - v.pick(52, 36), ko ? "적은 줄" : "the line", v)}
      <Cells key="line" id="line" x={v.cx} y={y.line} {...cell} cells={cells} />
      {title("out-name", outSpots[0], y.out - v.pick(60, 41), ko ? "가져온 값" : "values taken", v)}
      <Cells
        key="out"
        id="out"
        x={v.cx}
        y={y.out}
        w={0}
        near={box.near}
        h={box.h}
        size={box.size}
        cells={outs}
      />
      {rest ? (
        <Say
          key="rest-name"
          x={outSpots[3].x + outSpots[3].w / 2}
          y={y.out + v.pick(62, 42)}
          text={ko ? "다음 길이로 읽힘" : "read as the next length"}
          size={v.pick(19, 13)}
          anchor="end"
          tone="danger"
        />
      ) : null}
    </>
  );
}

function drawChunk(s: ChunkState, v: StageView, ko: boolean) {
  const y = v.pick({ ends: 142, line: 292, got: 432 }, { ends: 84, line: 224, got: 354 });
  const ends = v.pick([152, 808], [62, 338]);
  const cell = {
    w: v.pick(36, 17),
    near: v.pick(4, 3),
    apart: v.pick(22, 9),
    h: v.pick(62, 44),
    size: v.pick(25, 14),
  };
  const parts = [...CHUNKS.slice(0, s.sent), ...(s.ended ? [""] : [])];
  const cells: Cell[] = parts.flatMap((text, i) => {
    const now = s.ended ? text === "" : i === s.sent - 1 || (s.sent === 3 && i === 1);
    return [
      { id: `size-${i}`, label: String(text.length), group: i, tone: "focus" as const, lift: now },
      ...[...text].map((c, k) => ({
        id: `char-${i}-${k}`,
        label: shown(c),
        group: i,
        tone: "active" as const,
      })),
    ];
  });
  const all = CHUNKS.join("");
  const got = { w: v.pick(330, 214), h: v.pick(78, 54) };
  return (
    <>
      <Wire
        key="road"
        from={{ x: ends[0], y: y.ends }}
        to={{ x: ends[1], y: y.ends }}
        arrow
        tone="active"
        active={!s.ended}
      />
      <Device
        key="maker"
        kind="server"
        x={ends[0]}
        y={y.ends}
        size={v.pick(100, 60)}
        tone={s.ended ? "idle" : "active"}
        label={ko ? "만들며 보내는 쪽" : "makes and sends"}
        labelSize={v.pick(20, 14.5)}
      />
      <Device
        key="taker"
        kind="pc"
        x={ends[1]}
        y={y.ends}
        size={v.pick(100, 60)}
        tone="idle"
        label={ko ? "받는 쪽" : "receiver"}
        labelSize={v.pick(20, 14.5)}
      />
      {cells.length ? (
        <Cells key="line" id="line" x={v.cx} y={y.line} {...cell} cells={cells} />
      ) : null}
      <Block
        key={`got-${s.ended}`}
        x={v.cx}
        y={y.got}
        {...got}
        size={v.pick(27, 18)}
        label={s.ended ? all : ko ? "길이 모름" : "size unknown"}
        sub={s.ended ? (ko ? `${all.length}바이트, 끝` : `${all.length} bytes, done`) : undefined}
        mono={s.ended}
        tone={s.ended ? "done" : "dark"}
      />
    </>
  );
}

export default scene(
  { ko: "끝을 표시하기와 길이를 적기", en: "Marking the end or writing the length" },
  { scenarios, describe },
  (s: SplitState, v, ko) =>
    s.kind === "comma"
      ? drawComma(s, v, ko)
      : s.kind === "length"
        ? drawLength(s, v, ko)
        : drawChunk(s, v, ko),
);
