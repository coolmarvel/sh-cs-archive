"use client";

// 글 속에 바이트 넣기 (NET-027): 비트를 여덟씩에서 여섯씩으로 다시 끊어 글자로 바꾸고, 모자란 끝을 채우고, 길에서 누가 볼 때를 본다.
// 회색은 바이트, 청록은 바이트에서 온 비트, 주황은 모자라서 채운 것, 파랑은 Base64 의 글자다.
import {
  Block,
  Cells,
  Device,
  Say,
  Wire,
  cellSpots,
  cover,
  scene,
  type Cell,
  type StageView,
} from "@/components/stage";
import { bits, hex, utf8 } from "@/lib/bytes";
import {
  ENCODED,
  SECRET,
  WHOLE,
  describe,
  pads,
  reached,
  scenarios,
  sextets,
  type Base64State,
  type PlainState,
  type SplitState,
  type TailState,
} from "./frames";

/** 비트 줄. 여섯씩 끊고, 채운 0 은 주황이다 */
function bitCells(bytes: readonly number[], unit: 6 | 8, filled: boolean): Cell[] {
  const own = bytes.map(bits).join("");
  const all = unit === 6 && filled ? own.padEnd(Math.ceil(own.length / 6) * 6, "0") : own;
  return [...all].map((label, i) => ({
    label,
    group: Math.floor(i / unit),
    tone: i < own.length ? "teal" : "focus",
    lift: i >= own.length,
  }));
}

function drawSplit(s: SplitState, v: StageView, ko: boolean) {
  const y = v.pick(
    { bytes: 96, bits: 222, value: 334, letter: 444 },
    { bytes: 78, bits: 178, value: 272, letter: 370 },
  );
  const cut = reached(s, "cut");
  const bit = {
    x: v.cx,
    w: v.pick(29, 11.6),
    near: 3,
    apart: v.pick(cut ? 22 : 36, cut ? 9 : 13),
    h: v.pick(54, 34),
    size: v.pick(22, 12),
  };
  const cells = bitCells(WHOLE, cut ? 6 : 8, false);
  const spots = cellSpots({ ...bit, cells });
  const eights = cellSpots({ ...bit, apart: v.pick(36, 13), cells: bitCells(WHOLE, 8, false) });
  const byte = { w: v.pick(110, 66), h: v.pick(74, 48) };
  const parts = sextets(WHOLE).map((part, i) => ({ ...part, x: cover(spots, i * 6, i * 6 + 5).x }));
  const last = s.at === "letters";
  return (
    <>
      {last
        ? parts.map(({ x }, i) => (
            <Wire
              key={`to-${i}`}
              from={{ x, y: y.value }}
              to={{ x, y: y.letter }}
              arrow
              tone="active"
              active
            />
          ))
        : null}
      <Cells
        key="bytes"
        id="byte"
        x={v.cx}
        y={y.bytes}
        {...byte}
        near={cover(eights, 8, 15).x - cover(eights, 0, 7).x - byte.w}
        size={v.pick(32, 21)}
        cells={WHOLE.map((b) => ({ label: hex(b), tone: "idle" as const }))}
      />
      {reached(s, "bits") ? (
        <>
          <Say
            key={`unit-${cut}`}
            x={spots[0].x - bit.w / 2}
            y={y.bits - v.pick(46, 30)}
            text={ko ? `${cut ? "여섯" : "여덟"} 비트씩` : `${cut ? "six" : "eight"} bits each`}
            size={v.pick(19, 13)}
            anchor="start"
          />
          <Cells key="bits" id="bit" y={y.bits} {...bit} cells={cells} />
        </>
      ) : null}
      {reached(s, "values")
        ? parts.map(({ x, value, letter }, i) => [
            <Block
              key={`value-${i}`}
              x={x}
              y={y.value}
              w={v.pick(92, 58)}
              h={v.pick(62, 42)}
              size={v.pick(28, 18)}
              label={String(value)}
              tone="dark"
              lift={!last}
            />,
            last ? (
              <Block
                key={`letter-${i}`}
                x={x}
                y={y.letter}
                w={v.pick(92, 58)}
                h={v.pick(74, 48)}
                size={v.pick(36, 23)}
                label={letter}
                tone="active"
                lift
              />
            ) : null,
          ])
        : null}
    </>
  );
}

function drawTail(s: TailState, v: StageView) {
  const y = v.pick({ bytes: 118, bits: 262, letter: 416 }, { bytes: 88, bits: 212, letter: 344 });
  const bytes = utf8(s.text);
  const bit = {
    x: v.cx,
    w: v.pick(38, 15.6),
    near: v.pick(4, 3),
    apart: v.pick(26, 11),
    h: v.pick(62, 42),
    size: v.pick(26, 14.5),
  };
  const cells = bitCells(bytes, 6, s.at !== "cut");
  const spots = cellSpots({ ...bit, cells });
  const parts = sextets(bytes);
  const box = { x: v.cx, w: v.pick(92, 62), near: v.pick(40, 26) };
  const out: Cell[] = [
    ...parts.map(({ letter }) => ({ label: letter, tone: "active" as const })),
    ...Array.from({ length: pads(bytes) }, () => ({
      label: "=",
      tone: "focus" as const,
      lift: true,
    })),
  ];
  const outs = cellSpots({ ...box, cells: out });
  const tall = v.pick(78, 52);
  return (
    <>
      <Cells
        key={`bytes-${s.text}`}
        id="byte"
        x={v.cx}
        y={y.bytes}
        w={v.pick(120, 80)}
        near={v.pick(16, 10)}
        h={v.pick(78, 54)}
        size={v.pick(30, 20)}
        cells={bytes.map((b) => ({
          label: hex(b),
          sub: String.fromCharCode(b),
          tone: "idle" as const,
        }))}
      />
      <Cells key={`bits-${s.text}`} id="bit" y={y.bits} {...bit} cells={cells} />
      {s.at === "letters" ? (
        <>
          {parts.map((_, i) => (
            <Wire
              key={`to-${s.text}-${i}`}
              from={{
                x: cover(spots, i * 6, i * 6 + 5).x,
                y: y.bits + bit.h / 2 + v.pick(8, 6),
              }}
              to={{ x: outs[i].x, y: y.letter - tall / 2 - v.pick(8, 6) }}
              arrow
              free
              tone="active"
              active
            />
          ))}
          <Cells
            key={`out-${s.text}`}
            id="out"
            y={y.letter}
            {...box}
            h={tall}
            size={v.pick(36, 23)}
            cells={out}
          />
        </>
      ) : null}
    </>
  );
}

function drawPlain(s: PlainState, v: StageView, ko: boolean) {
  const y = v.pick({ road: 130, seen: 282, read: 416 }, { road: 98, seen: 236, read: 364 });
  const ends = v.pick([132, 828], [48, 352]);
  const size = v.pick(100, 60);
  const sealed = s.at === "sealed";
  const parcel = {
    x: v.cx,
    y: y.road,
    w: v.pick(330, 188),
    h: v.pick(74, 50),
    size: v.pick(27, 17),
  };
  const watch = s.at !== "sent";
  return (
    <>
      <Wire
        key="road"
        from={{ x: ends[0], y: y.road }}
        to={{ x: ends[1], y: y.road }}
        arrow
        tone={sealed ? "done" : "active"}
        active
      />
      {watch ? (
        <Wire
          key={`look-${sealed}`}
          from={{ x: v.cx, y: y.road + parcel.h / 2 + v.pick(8, 6) }}
          to={{ x: v.cx, y: y.seen - v.pick(58, 38) }}
          arrow
          free
          tone={sealed ? "done" : "danger"}
          active
        />
      ) : null}
      <Device
        key="browser"
        kind="pc"
        x={ends[0]}
        y={y.road}
        size={size}
        tone="idle"
        label={ko ? "브라우저" : "browser"}
        labelSize={v.pick(20, 14.5)}
      />
      <Device
        key="server"
        kind="server"
        x={ends[1]}
        y={y.road}
        size={size}
        tone="idle"
        label={ko ? "서버" : "server"}
        labelSize={v.pick(20, 14.5)}
      />
      <Block
        key={`parcel-${sealed}`}
        {...parcel}
        label={sealed ? (ko ? "암호화한 바이트" : "encrypted bytes") : ENCODED}
        mono={!sealed}
        tone={sealed ? "done" : "active"}
      />
      {watch ? (
        <>
          <Device
            key="someone"
            kind="person"
            x={v.cx}
            y={y.seen}
            size={v.pick(84, 54)}
            tone={s.at === "read" ? "danger" : "idle"}
            label={ko ? "길에서 보는 이" : "someone on the way"}
            labelSize={v.pick(20, 14.5)}
          />
          {s.at === "read" ? (
            <Block
              key="secret"
              x={v.cx}
              y={y.read}
              w={v.pick(330, 188)}
              h={v.pick(66, 46)}
              size={v.pick(27, 17)}
              label={SECRET}
              tone="danger"
              lift
            />
          ) : null}
        </>
      ) : null}
    </>
  );
}

export default scene(
  { ko: "글 속에 바이트 넣기", en: "Putting bytes inside text" },
  { scenarios, describe },
  (s: Base64State, v, ko) =>
    s.kind === "split"
      ? drawSplit(s, v, ko)
      : s.kind === "tail"
        ? drawTail(s, v)
        : drawPlain(s, v, ko),
);
