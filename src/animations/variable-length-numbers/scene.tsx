"use client";

// 작은 수는 짧게 적기 (NET-027): 비트를 일곱씩 끊어 표시를 붙이고, 표시를 보고 이어진 줄에서 수를 떼고, 음수에 새 번호를 매긴다.
// 청록은 수에서 온 비트, 회색은 채운 0 과 아직 읽지 않은 바이트, 주황은 이어짐을 알리는 비트, 파랑은 나온 바이트, 초록은 읽어 낸 수다.
import {
  Block,
  Cells,
  Say,
  Wire,
  Zone,
  cellSpots,
  cover,
  scene,
  spread,
  type Cell,
  type StageView,
} from "@/components/stage";
import { hex } from "@/lib/bytes";
import {
  BYTES,
  NUMBER,
  ORDER,
  PIECES,
  RAW,
  SAMPLES,
  STREAM,
  describe,
  more,
  numbersIn,
  paddedBits,
  reached,
  scenarios,
  varint,
  zigzag,
  type NumberState,
  type PackState,
  type SignState,
  type StreamState,
} from "./frames";

function drawPack(s: PackState, v: StageView) {
  const y = v.pick({ number: 106, bits: 262, bytes: 416 }, { number: 80, bits: 208, bytes: 338 });
  const swap = reached(s, "swap");
  const mark = reached(s, "mark");
  const bit = {
    x: v.cx,
    w: v.pick(42, 18),
    near: v.pick(4, 3),
    apart: reached(s, "cut") ? v.pick(34, 14) : v.pick(4, 3),
    h: v.pick(62, 42),
    size: v.pick(27, 15),
  };
  /** 조각마다 비트에 이름을 붙인다. 자리를 바꾸어도 같은 비트다 */
  const groups = PIECES.map((piece, p): Cell[] => {
    const all = swap ? paddedBits(piece) : piece;
    const filled = all.length - piece.length;
    return [
      ...(mark
        ? [{ id: `mark-${p}`, label: p ? "1" : "0", tone: "focus" as const, lift: s.at === "mark" }]
        : []),
      ...[...all].map((label, i) => ({
        id: `bit-${p}-${i - filled}`,
        label,
        tone: i < filled ? ("idle" as const) : ("teal" as const),
      })),
    ].map((cell) => ({ ...cell, group: p }));
  });
  const cells = (swap ? [...groups].reverse() : groups).flat();
  const spots = cellSpots({ ...bit, cells });
  const half = (i: number) => cover(spots, i * 8, i * 8 + 7).x;
  return (
    <>
      <Block
        key="number"
        x={v.cx}
        y={y.number}
        w={v.pick(170, 112)}
        h={v.pick(82, 56)}
        size={v.pick(36, 23)}
        label={String(NUMBER)}
        tone="dark"
      />
      {s.at === "hex"
        ? BYTES.map((_, i) => (
            <Wire
              key={`to-${i}`}
              from={{ x: half(i), y: y.bits + bit.h / 2 + v.pick(8, 6) }}
              to={{ x: half(i), y: y.bytes - v.pick(48, 34) }}
              arrow
              free
              tone="active"
              active
            />
          ))
        : null}
      <Cells key="bits" id="b" y={y.bits} {...bit} cells={cells} />
      {s.at === "hex"
        ? BYTES.map((b, i) => (
            <Block
              key={`byte-${i}`}
              x={half(i)}
              y={y.bytes}
              w={v.pick(130, 82)}
              h={v.pick(80, 56)}
              size={v.pick(36, 23)}
              label={hex(b)}
              tone="active"
              lift
            />
          ))
        : null}
    </>
  );
}

function drawStream(s: StreamState, v: StageView, ko: boolean) {
  const y = v.pick({ flag: 130, bytes: 216, value: 404 }, { flag: 112, bytes: 178, value: 330 });
  const cell = { x: v.cx, w: v.pick(96, 56), near: v.pick(14, 9), h: v.pick(82, 56) };
  const spots = cellSpots({ ...cell, cells: STREAM.map(() => ({})) });
  const found = numbersIn(STREAM).slice(0, s.read);
  const last = found[found.length - 1];
  const inNow = (i: number) => !!last && i >= last.at && i < last.at + last.bytes.length;
  const seen = last ? last.at + last.bytes.length : 0;
  return (
    <>
      <Say
        key="flag-name"
        x={spots[0].x - cell.w / 2}
        y={y.flag - v.pick(40, 28)}
        text={ko ? "맨 앞 비트" : "first bit"}
        size={v.pick(19, 13)}
        anchor="start"
      />
      {found.map((n) => {
        const run = cover(spots, n.at, n.at + n.bytes.length - 1);
        const bottom = y.bytes + cell.h / 2;
        return [
          <Zone
            key={`run-${n.at}`}
            x={run.x}
            y={y.bytes}
            w={run.w + v.pick(10, 7)}
            h={cell.h + v.pick(18, 12)}
            tone="active"
            on
          />,
          <Wire
            key={`way-${n.at}`}
            from={{ x: run.x, y: bottom + v.pick(18, 12) }}
            to={{ x: run.x, y: y.value - v.pick(52, 36) }}
            arrow
            free
            tone="done"
            active
          />,
          <Block
            key={`value-${n.at}`}
            x={run.x}
            y={y.value}
            w={v.pick(120, 72)}
            h={v.pick(86, 58)}
            size={v.pick(36, 23)}
            label={String(n.value)}
            tone="done"
          />,
        ];
      })}
      {STREAM.map((b, i) => [
        <Block
          key={`flag-${i}`}
          x={spots[i].x}
          y={y.flag}
          w={v.pick(40, 28)}
          h={v.pick(44, 32)}
          size={v.pick(24, 16)}
          label={more(b) ? "1" : "0"}
          tone="focus"
          lift={inNow(i)}
        />,
        <Block
          key={`byte-${i}`}
          x={spots[i].x}
          y={y.bytes}
          w={cell.w}
          h={cell.h}
          size={v.pick(34, 21)}
          label={hex(b)}
          tone={i < seen ? "active" : "idle"}
        />,
      ])}
    </>
  );
}

function drawSign(s: SignState, v: StageView, ko: boolean) {
  const y = v.pick(
    { raw: 108, order: 226, code: 310, out: 442 },
    { raw: 74, order: 176, code: 236, out: 356 },
  );
  const small = v.pick(19, 13);
  const raw = {
    x: v.cx,
    w: v.pick(66, 32),
    near: v.pick(6, 4),
    h: v.pick(60, 42),
    size: v.pick(25, 15),
  };
  const rawCells: Cell[] = RAW.map((b) => ({ label: hex(b), tone: "active" }));
  const rawSpots = cellSpots({ ...raw, cells: rawCells });
  const cell = {
    x: v.cx,
    w: v.pick(84, 46),
    near: v.pick(10, 5),
    h: v.pick(54, 38),
    size: v.pick(25, 16),
  };
  const spots = cellSpots({ ...cell, cells: ORDER.map(() => ({})) });
  const one = s.at === "one";
  const at = ORDER.indexOf(-1);
  const name = (id: string, spot: { x: number; w: number }, top: number, text: string) => (
    <Say key={id} x={spot.x - spot.w / 2} y={top} text={text} size={small} anchor="start" />
  );
  const samples = s.at === "samples" ? SAMPLES : ([-1] as const);
  const box = { w: v.pick(150, 82), h: v.pick(80, 56) };
  const outX = (i: number) =>
    samples.length === 1 ? spots[at].x : spread(v.cx, samples.length, v.pick(176, 93), i);
  return (
    <>
      {name(
        "raw-name",
        rawSpots[0],
        y.raw - v.pick(50, 34),
        ko ? "-1 을 그대로 담으면" : "-1 packed as it is",
      )}
      <Cells key="raw" id="raw" y={y.raw} {...raw} cells={rawCells} />
      {s.at === "raw" ? null : (
        <>
          {name(
            "order-name",
            spots[0],
            y.order - v.pick(46, 32),
            ko ? "수(위)와 새 번호(아래)" : "number (top) and its new number (below)",
          )}
          <Cells
            key="order"
            id="order"
            y={y.order}
            {...cell}
            cells={ORDER.map((n) => ({ label: String(n), tone: "teal", lift: one && n === -1 }))}
          />
          <Cells
            key="code"
            id="code"
            y={y.code}
            {...cell}
            cells={ORDER.map((n) => ({
              label: String(zigzag(n)),
              tone: "focus",
              lift: one && n === -1,
            }))}
          />
        </>
      )}
      {one || s.at === "samples" ? (
        <>
          {one ? (
            <Wire
              key="way"
              from={{ x: spots[at].x, y: y.code + cell.h / 2 + v.pick(8, 6) }}
              to={{ x: spots[at].x, y: y.out - box.h / 2 - v.pick(8, 6) }}
              arrow
              free
              tone="done"
              active
            />
          ) : null}
          {samples.map((n, i) => (
            <Block
              key={`out-${n}`}
              x={outX(i)}
              y={y.out}
              {...box}
              size={v.pick(32, 20)}
              label={varint(BigInt(zigzag(n)))
                .map(hex)
                .join(" ")}
              sub={String(n)}
              tone="done"
              lift={one}
            />
          ))}
        </>
      ) : null}
    </>
  );
}

export default scene(
  { ko: "작은 수는 짧게 적기", en: "Fewer bytes for small numbers" },
  { scenarios, describe },
  (s: NumberState, v, ko) =>
    s.kind === "pack"
      ? drawPack(s, v)
      : s.kind === "stream"
        ? drawStream(s, v, ko)
        : drawSign(s, v, ko),
);
