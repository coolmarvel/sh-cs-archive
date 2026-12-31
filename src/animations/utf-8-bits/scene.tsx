"use client";

// 번호의 비트를 나눠 담기 (NET-026): 비트 열여섯 개가 표시를 달고 세 바이트가 되고, 첫 바이트의 표시를 글자마다 견주고,
// 앞을 잃은 줄을 다시 읽는다. 청록은 번호에서 온 비트, 주황은 표시, 파랑은 첫 바이트, 회색은 이어지는 바이트,
// 빨강은 글자의 처음이 될 수 없어 읽지 못한 바이트다.
import { Fragment } from "react";
import {
  Block,
  Device,
  Say,
  Wire,
  Zone,
  lay,
  scene,
  spread,
  type StageView,
} from "@/components/stage";
import { bits, codePoint, hex, utf8 } from "@/lib/bytes";
import {
  BYTES,
  LETTER,
  MARKS,
  PIECES,
  SIZES,
  SMILE,
  STREAM,
  describe,
  markOf,
  reached,
  runs,
  scenarios,
  type LengthState,
  type LostState,
  type SplitState,
} from "./frames";

const toneOf = (first: boolean) => (first ? ("active" as const) : ("idle" as const));

function drawSplit(s: SplitState, v: StageView) {
  const y = v.pick({ letter: 104, bits: 262, bytes: 412 }, { letter: 66, bits: 180, bytes: 0 });
  const cell = { w: v.pick(31, 19), h: v.pick(56, 34), size: v.pick(25, 14) };
  const head = lay(v.cx, [v.pick(92, 58), v.pick(190, 118)], v.pick(18, 12));
  const at = { cut: reached(s, "cut"), mark: reached(s, "mark"), hex: s.at === "hex" };
  // 좁은 쪽은 표시를 단 뒤에 바이트마다 한 줄이 된다
  const rows = v.narrow && at.mark;
  const big = rows ? { w: 29, h: 42, size: 18 } : cell;
  const pitch = big.w + v.pick(4, rows ? 3 : 2);
  const gap = v.pick(at.mark ? 20 : 34, 9);
  const lengths = PIECES.map((p, i) => p.length + (at.mark ? MARKS[i].length : 0));
  const before = (i: number) => lengths.slice(0, i).reduce((a, b) => a + b, 0);
  const wide = before(3) * pitch + (at.cut ? 2 * gap : 0);
  const rowY = (i: number) => (rows ? 176 + i * 78 : y.bits);
  /** i 번째 조각의 j 번째 칸 */
  const xOf = (i: number, j: number) =>
    rows
      ? v.cx - 38 + (j - 3.5) * pitch
      : v.cx - wide / 2 + pitch * (before(i) + j + 0.5) + (at.cut ? i * gap : 0);
  const middle = (i: number) => (xOf(i, 0) + xOf(i, lengths[i] - 1)) / 2;
  return (
    <>
      <Block
        key="letter"
        {...head[0]}
        y={y.letter}
        h={v.pick(78, 52)}
        size={v.pick(42, 28)}
        mono={false}
        label={LETTER}
        tone="dark"
      />
      <Block
        key="code"
        {...head[1]}
        y={y.letter}
        h={v.pick(78, 52)}
        size={v.pick(32, 20)}
        label={codePoint(LETTER)}
        tone="dark"
      />
      {reached(s, "bits")
        ? PIECES.map((piece, i) => (
            <Fragment key={i}>
              {at.mark
                ? [...MARKS[i]].map((b, j) => (
                    <Block
                      key={`mark-${i}-${j}`}
                      x={xOf(i, j)}
                      y={rowY(i)}
                      {...big}
                      label={b}
                      tone="focus"
                      lift={s.at === "mark"}
                    />
                  ))
                : null}
              {[...piece].map((b, j) => (
                <Block
                  key={`bit-${i}-${j}`}
                  x={xOf(i, j + (at.mark ? MARKS[i].length : 0))}
                  y={rowY(i)}
                  {...big}
                  label={b}
                  tone="teal"
                />
              ))}
              {at.hex ? (
                <Block
                  key={`byte-${i}`}
                  x={rows ? v.cx + 132 : middle(i)}
                  y={rows ? rowY(i) : y.bytes}
                  w={v.pick(120, 62)}
                  h={v.pick(74, 46)}
                  size={v.pick(34, 21)}
                  label={hex(BYTES[i])}
                  tone={toneOf(i === 0)}
                  lift
                  from={rows ? undefined : { x: middle(i), y: rowY(i) }}
                />
              ) : null}
            </Fragment>
          ))
        : null}
    </>
  );
}

function drawLengths(s: LengthState, v: StageView, ko: boolean) {
  const y = v.pick({ head: 62, top: 124, pitch: 96 }, { head: 72, top: 116, pitch: 74 });
  const letter = { x: v.pick(116, 34), w: v.pick(84, 42), h: v.pick(66, 42) };
  const bit = { x: v.pick(372, 142), pitch: v.pick(43, 19.6), w: v.pick(39, 17.6) };
  const byte = { x: v.pick(622, 243), pitch: v.pick(80, 37), w: v.pick(76, 34) };
  return (
    <>
      <Say
        key="head-bits"
        x={bit.x}
        y={y.head}
        text={ko ? "첫 바이트의 비트" : "bits of the first byte"}
        size={v.pick(19, 13)}
        dim
      />
      <Say
        key="head-bytes"
        x={byte.x + 1.5 * byte.pitch}
        y={y.head}
        text={ko ? "바이트" : "bytes"}
        size={v.pick(19, 13)}
        dim
      />
      {SIZES.slice(0, s.shown).map((c, r) => {
        const all = utf8(c);
        const line = y.top + r * y.pitch;
        return (
          <Fragment key={c}>
            {c === SMILE ? (
              <Device
                key={`letter-${r}`}
                kind="smile"
                x={letter.x}
                y={line}
                size={v.pick(68, 42)}
                tone="idle"
              />
            ) : (
              <Block
                key={`letter-${r}`}
                {...letter}
                y={line}
                size={v.pick(34, 21)}
                mono={false}
                label={c}
                tone="dark"
              />
            )}
            {[...bits(all[0])].map((b, i) => {
              const mark = i < markOf(all[0]);
              return (
                <Block
                  key={`bit-${r}-${i}`}
                  x={spread(bit.x, 8, bit.pitch, i)}
                  y={line}
                  w={bit.w}
                  h={v.pick(58, 38)}
                  size={v.pick(26, 14)}
                  label={b}
                  tone={mark ? "focus" : "teal"}
                  lift={mark && (s.sum || r === s.shown - 1)}
                />
              );
            })}
            {all.map((b, i) => (
              <Block
                key={`byte-${r}-${i}`}
                x={byte.x + i * byte.pitch}
                y={line}
                w={byte.w}
                h={v.pick(58, 38)}
                size={v.pick(26, 15)}
                label={hex(b)}
                tone={toneOf(i === 0)}
              />
            ))}
          </Fragment>
        );
      })}
    </>
  );
}

function drawLost(s: LostState, v: StageView, ko: boolean) {
  const y = v.pick({ name: 104, bytes: 176, letters: 372 }, { name: 92, bytes: 146, letters: 296 });
  const cell = { w: v.pick(56, 26), h: v.pick(66, 46) };
  const pitch = v.pick(64, 28.4);
  const gap = v.pick(24, 8.4);
  const wide = STREAM.length * pitch + 3 * gap;
  const xOf = (i: number) => v.cx - wide / 2 + pitch * (i + 0.5) + Math.floor(i / 3) * gap;
  const bad = new Set(runs(s).flatMap((r) => (r.letter === null ? [r.at] : [])));
  return (
    <>
      <Say
        key="name"
        x={v.cx}
        y={y.name}
        text={ko ? "받은 바이트" : "bytes received"}
        size={v.pick(20, 14)}
      />
      {runs(s).map((r) => {
        const x = (xOf(r.at) + xOf(r.at + r.bytes.length - 1)) / 2;
        const good = r.letter !== null;
        const box = {
          w: (r.bytes.length - 1) * pitch + cell.w + v.pick(12, 5),
          h: cell.h + v.pick(20, 14),
        };
        return (
          <Fragment key={r.at}>
            {good ? <Zone key={`run-${r.at}`} x={x} y={y.bytes} {...box} tone="active" on /> : null}
            {s.read ? (
              <>
                <Wire
                  key={`wire-${s.lost}-${r.at}`}
                  from={{ x, y: y.bytes + cell.h / 2 + v.pick(14, 10) }}
                  to={{ x, y: y.letters - v.pick(50, 36) }}
                  arrow
                  free
                  tone={good ? "done" : "danger"}
                  active
                />
                <Block
                  key={`letter-${s.lost}-${r.at}`}
                  x={x}
                  y={y.letters}
                  w={good ? v.pick(110, 70) : v.pick(54, 26)}
                  h={v.pick(84, 58)}
                  size={good ? v.pick(40, 26) : v.pick(36, 24)}
                  mono={!good}
                  label={r.letter ?? "\ufffd"}
                  tone={good ? "done" : "danger"}
                />
              </>
            ) : null}
          </Fragment>
        );
      })}
      {STREAM.map((b, i) => (
        <Block
          key={`byte-${i}`}
          x={xOf(i)}
          y={y.bytes}
          {...cell}
          size={v.pick(25, 14)}
          label={i < s.lost ? "" : hex(b)}
          tone={i < s.lost ? "ghost" : bad.has(i) ? "danger" : toneOf(i % 3 === 0)}
        />
      ))}
    </>
  );
}

export default scene(
  { ko: "번호의 비트를 나눠 담기", en: "Splitting a number's bits" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "split"
      ? drawSplit(s, v)
      : s.kind === "length"
        ? drawLengths(s, v, ko)
        : drawLost(s, v, ko),
);
