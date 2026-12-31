"use client";

// 16비트 칸과 바이트의 차례 (NET-026): 한 칸을 두 차례로 적어 읽고, 넘치는 번호를 두 칸으로 나누고, 길이를 세 가지로 센다.
// 파랑은 번호의 큰 쪽, 보라는 작은 쪽을 담은 것이다. 청록은 번호에서 온 비트, 주황은 표시다.
import { Fragment } from "react";
import {
  Block,
  Device,
  Say,
  Wire,
  Zone,
  lay,
  scene,
  type StageView,
  type Tone,
} from "@/components/stage";
import { codePoint, hex, hexOf } from "@/lib/bytes";
import {
  COUNTS,
  GA,
  HALVES,
  MARKS,
  ORDERS,
  PIECES,
  PLAIN,
  SMILE,
  UNITS,
  WORD,
  describe,
  reached,
  readAs,
  scenarios,
  total,
  written,
  type CountState,
  type Order,
  type OrderState,
  type PairState,
} from "./frames";

const halfTone = (big: boolean): Tone => (big ? "active" : "violet");

function drawOrder(s: OrderState, v: StageView, ko: boolean) {
  const top = v.pick(96, 82);
  const head = lay(v.cx, [v.pick(92, 58), v.pick(190, 118)], v.pick(18, 12));
  const row = (i: number) => v.pick(240, 204) + i * v.pick(146, 150);
  const bytes = { x: v.pick(330, 48), pitch: v.pick(84, 56), w: v.pick(78, 52), h: v.pick(76, 52) };
  const out = { x: v.pick(790, 330), w: v.pick(180, 112) };
  const road = [bytes.x + bytes.pitch * 1.5 + v.pick(4, 2), out.x - out.w / 2 - v.pick(8, 6)];
  const [wrote, reads] = [ko ? "적음" : "written", ko ? "읽음" : "read"].map(
    (did) => (o: Order) =>
      ko
        ? `${o === "be" ? "큰" : "작은"} 쪽부터 ${did}`
        : `${did} ${o === "be" ? "big" : "little"} first`,
  );
  return (
    <>
      <Block
        key="letter"
        {...head[0]}
        y={top}
        h={v.pick(78, 52)}
        size={v.pick(42, 28)}
        mono={false}
        label={GA}
        tone="dark"
      />
      <Block
        key="code"
        {...head[1]}
        y={top}
        h={v.pick(78, 52)}
        size={v.pick(32, 20)}
        label={codePoint(GA)}
        tone="dark"
      />
      {ORDERS.slice(0, s.rows).map((order, i) => {
        const reader = s.readers[i];
        const got = reader ? readAs(written(order), reader) : null;
        const right = got === GA;
        return (
          <Fragment key={order}>
            <Say
              key={`name-${order}`}
              x={v.pick(56, bytes.x - bytes.w / 2)}
              y={v.pick(row(i), row(i) - 44)}
              text={wrote(order)}
              size={v.pick(21, 14)}
              anchor="start"
            />
            {written(order).map((b, j) => (
              <Block
                key={`byte-${order}-${b}`}
                x={bytes.x + j * bytes.pitch}
                y={row(i)}
                w={bytes.w}
                h={bytes.h}
                size={v.pick(32, 22)}
                label={hex(b)}
                tone={halfTone(b === HALVES[0])}
                from={{ x: head[1].x, y: top }}
              />
            ))}
            {got ? (
              <>
                <Wire
                  key={`read-${order}-${reader}`}
                  from={{ x: road[0], y: row(i) }}
                  to={{ x: road[1], y: row(i) }}
                  arrow
                  free
                  tone={right ? "done" : "danger"}
                  active
                />
                <Say
                  key={`reads-${order}-${reader}`}
                  x={(road[0] + road[1]) / 2}
                  y={row(i) - v.pick(26, 44)}
                  text={reads(reader)}
                  size={v.pick(18, 14)}
                  tone={right ? "done" : "danger"}
                />
                <Block
                  key={`got-${order}-${reader}`}
                  x={out.x}
                  y={row(i)}
                  w={out.w}
                  h={v.pick(92, 66)}
                  size={v.pick(38, 25)}
                  mono={false}
                  label={got}
                  sub={codePoint(got)}
                  tone={right ? "done" : "danger"}
                />
              </>
            ) : null}
          </Fragment>
        );
      })}
    </>
  );
}

function drawPair(s: PairState, v: StageView, ko: boolean) {
  const head = lay(v.cx, [v.pick(80, 54), v.pick(210, 128)], v.pick(18, 12));
  const top = v.pick(92, 62);
  // 첫 단계는 한 칸에 드는 열여섯 비트와 넘치는 하나를 떼어 놓는다
  const cut = s.at === "number" || reached(s, "cut");
  const mark = reached(s, "mark");
  // 좁은 쪽은 표시를 단 뒤에 칸마다 한 줄이 된다
  const rows = v.narrow && mark;
  const cell = v.narrow
    ? { w: rows ? 20 : 16.2, h: rows ? 38 : 32, size: rows ? 14 : 12.5 }
    : { w: mark ? 23.4 : 33, h: 56, size: mark ? 19 : 24 };
  const pitch = cell.w + v.pick(3, 2);
  const gap = s.at === "number" ? v.pick(26, 14) : v.pick(mark ? 24 : 40, 8);
  const pieces = s.at === "number" ? [PLAIN.slice(0, 1), PLAIN.slice(1)] : PIECES;
  const lengths = pieces.map((p, i) => p.length + (mark ? MARKS[i].length : 0));
  const wide = lengths.reduce((a, b) => a + b, 0) * pitch + (cut ? gap : 0);
  const rowY = (i: number) => v.pick(282, rows ? 186 + i * 128 : 196);
  const xOf = (i: number, j: number) =>
    rows
      ? v.cx + (j - 7.5) * pitch
      : v.cx - wide / 2 + pitch * ((i ? lengths[0] : 0) + j + 0.5) + (cut ? i * gap : 0);
  const middle = (i: number) => (xOf(i, 0) + xOf(i, lengths[i] - 1)) / 2;
  /** 뒤에서부터 센 번호로 이름을 붙인다. 번호가 스무 비트로 바뀌어도 같은 비트가 그 자리에서 이어진다 */
  const bitKey = (i: number, j: number) =>
    `bit-${pieces.slice(i).reduce((sum, p) => sum + p.length, 0) - j}`;
  return (
    <>
      <Device key="smile" kind="smile" x={head[0].x} y={top} size={v.pick(84, 54)} tone="idle" />
      <Block
        key="code"
        {...head[1]}
        y={top}
        h={v.pick(78, 52)}
        size={v.pick(32, 20)}
        label={codePoint(SMILE)}
        tone="dark"
      />
      {s.at === "number" ? (
        <>
          <Zone
            key="unit"
            x={middle(1)}
            y={rowY(1)}
            w={16 * pitch + v.pick(13, 8)}
            h={cell.h + v.pick(16, 12)}
          />
          <Say
            key="unit-name"
            x={middle(1)}
            y={rowY(1) - v.pick(56, 38)}
            text={ko ? "16비트 한 칸" : "one 16-bit unit"}
            size={v.pick(20, 14)}
          />
        </>
      ) : (
        <Say
          key="minus"
          x={v.cx}
          y={v.pick(196, 128)}
          text="1F600 - 10000 = F600"
          size={v.pick(23, 15)}
          mono
          dim={s.at !== "rest"}
        />
      )}
      {pieces.map((piece, i) => (
        <Fragment key={i}>
          {mark
            ? [...MARKS[i]].map((b, j) => (
                <Block
                  key={`mark-${i}-${j}`}
                  x={xOf(i, j)}
                  y={rowY(i)}
                  {...cell}
                  label={b}
                  tone="focus"
                  lift={s.at === "mark"}
                />
              ))
            : null}
          {[...piece].map((b, j) => (
            <Block
              key={bitKey(i, j)}
              x={xOf(i, j + (mark ? MARKS[i].length : 0))}
              y={rowY(i)}
              {...cell}
              label={b}
              tone={s.at === "number" && i === 0 ? "danger" : "teal"}
              lift={s.at === "number" && i === 0}
            />
          ))}
          {s.at === "units" ? (
            <Block
              key={`unit-${i}`}
              x={middle(i)}
              y={rowY(i) + v.pick(138, 54)}
              w={v.pick(190, 112)}
              h={v.pick(74, 46)}
              size={v.pick(34, 22)}
              label={hexOf(UNITS[i], 4)}
              tone={halfTone(i === 0)}
              lift
              from={{ x: middle(i), y: rowY(i) }}
            />
          ) : null}
        </Fragment>
      ))}
    </>
  );
}

function drawCount(s: CountState, v: StageView, ko: boolean) {
  const cell = v.pick(76, 37);
  const air = v.pick(6, 3);
  const left = v.pick([190, 452], [74, 196]);
  const y = v.pick({ letters: 96, rows: 196, pitch: 104 }, { letters: 98, rows: 182, pitch: 92 });
  const sum = v.pick(848, 372);
  const names = ko ? ["번호", "UTF-16", "UTF-8"] : ["numbers", "UTF-16", "UTF-8"];
  const slots = [3, 4];
  const wideOf = (g: number, n: number) => (slots[g] / n) * cell - air;
  const xOf = (g: number, n: number, i: number) => left[g] + (slots[g] / n) * cell * (i + 0.5);
  return (
    <>
      <Block
        key="letter-0"
        x={xOf(0, 1, 0)}
        y={y.letters}
        w={v.pick(84, 50)}
        h={v.pick(74, 46)}
        size={v.pick(38, 25)}
        mono={false}
        label={WORD[0]}
        tone="dark"
      />
      <Device
        key="letter-1"
        kind="smile"
        x={xOf(1, 1, 0)}
        y={y.letters}
        size={v.pick(80, 50)}
        tone="idle"
      />
      <Say
        key="sum"
        x={sum}
        y={y.letters}
        text={ko ? "길이" : "length"}
        size={v.pick(20, 13)}
        dim
      />
      {COUNTS.slice(0, s.rows).map((row, r) => {
        const line = y.rows + r * y.pitch;
        return (
          <Fragment key={r}>
            <Say
              key={`name-${r}`}
              x={v.pick(48, 12)}
              y={line}
              text={names[r]}
              size={v.pick(21, 13)}
              anchor="start"
            />
            {row.map((parts, g) =>
              parts.map((text, i) => {
                const half = r === 1 && parts.length === 2;
                const gone = s.cut && half;
                return (
                  <Block
                    key={`part-${r}-${g}-${i}`}
                    x={xOf(g, parts.length, i)}
                    y={line}
                    w={wideOf(g, parts.length)}
                    h={v.pick(62, 42)}
                    size={v.pick(26, 15)}
                    label={gone && i ? "" : text}
                    tone={gone ? (i ? "ghost" : "danger") : half ? halfTone(i === 0) : "idle"}
                    lift={gone && !i}
                    dim={s.cut && r !== 1}
                  />
                );
              }),
            )}
            <Say
              key={`total-${r}`}
              x={sum}
              y={line}
              text={String(s.cut && r === 1 ? 2 : total(r))}
              size={v.pick(32, 21)}
              mono
              dim={s.cut && r !== 1}
              tone={s.cut && r === 1 ? "danger" : undefined}
            />
          </Fragment>
        );
      })}
    </>
  );
}

export default scene(
  { ko: "16비트 칸과 바이트의 차례", en: "16-bit units and byte order" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "order"
      ? drawOrder(s, v, ko)
      : s.kind === "pair"
        ? drawPair(s, v, ko)
        : drawCount(s, v, ko),
);
