"use client";

// 한글을 두 바이트에 (NET-025): 94줄 94칸의 표에서 한 글자를 짚고, 표에 없는 글자를 적어 보고, 한 바이트를 잃은 줄을 읽는다.
import { Fragment } from "react";
import {
  Block,
  Pill,
  Say,
  Wire,
  Zone,
  lay,
  scene,
  spread,
  type StageView,
} from "@/components/stage";
import { hex } from "@/lib/bytes";
import {
  COUNTS,
  HAN,
  HANGUL_ROWS,
  SHIFT,
  SIDE,
  STREAM,
  WORD,
  bytesOf,
  describe,
  pairs,
  reached,
  readPair,
  scenarios,
  type GridState,
  type MissingState,
  type ShiftState,
} from "./frames";

function drawGrid(s: GridState, v: StageView, ko: boolean) {
  const side = v.pick(360, 206);
  const box = { l: v.pick(110, 106), t: v.pick(92, 50) };
  const atRow = (row: number) => box.t + (side * (row - 0.5)) / SIDE;
  const atCell = (cell: number) => box.l + (side * (cell - 0.5)) / SIDE;
  const band = {
    top: box.t + (side * (HANGUL_ROWS[0] - 1)) / SIDE,
    bottom: box.t + (side * HANGUL_ROWS[1]) / SIDE,
  };
  const spot = { x: atCell(HAN.cell), y: atRow(HAN.row) };
  const small = v.pick(18, 13);
  const right = v.pick({ x: 690, y: 196, mix: 372 }, { x: v.cx, y: 316, mix: 402 });
  const num = { w: v.pick(170, 116), h: v.pick(92, 58) };
  const seen = { row: reached(s, "row"), cell: reached(s, "cell"), add: reached(s, "add") };
  const [hi, lo] = bytesOf(HAN);
  const numbers = [
    { n: HAN.row, byte: hi, on: seen.row, name: ko ? "줄" : "row", tone: "active" as const },
    { n: HAN.cell, byte: lo, on: seen.cell, name: ko ? "칸" : "cell", tone: "teal" as const },
  ];
  const mixed = lay(
    right.x,
    [0, 1, 2].map(() => v.pick(104, 72)),
    [v.pick(26, 16), v.pick(6, 4)],
  );
  return (
    <>
      <Zone key="table" x={box.l + side / 2} y={box.t + side / 2} w={side} h={side} />
      <Zone
        key="hangul"
        x={box.l + side / 2}
        y={(band.top + band.bottom) / 2}
        w={side - v.pick(10, 6)}
        h={band.bottom - band.top}
        tone="violet"
        on
      />
      {[
        { key: "signs", text: ko ? "기호" : "symbols", y: (box.t + band.top) / 2 },
        {
          key: "letters",
          text: ko ? "한글" : "Korean letters",
          y: band.top + (band.bottom - band.top) * 0.36,
        },
        { key: "hanja", text: ko ? "한자" : "hanja", y: box.t + side * 0.72 },
      ].map((one) => (
        <Say
          key={one.key}
          x={seen.cell ? box.l + side * 0.25 : box.l + side / 2}
          y={one.y}
          text={one.text}
          size={small}
          dim={one.key !== "letters"}
        />
      ))}
      {seen.row ? (
        <>
          <Wire
            key="row-line"
            from={{ x: box.l - v.pick(10, 6), y: spot.y }}
            to={{ x: seen.cell ? spot.x - v.pick(20, 13) : box.l + side, y: spot.y }}
            free
            tone="active"
            active
          />
          <Say
            key="row-no"
            x={box.l - v.pick(32, 20)}
            y={spot.y}
            text={String(HAN.row)}
            size={v.pick(22, 15)}
            mono
            tone="active"
          />
        </>
      ) : null}
      {seen.cell ? (
        <>
          <Wire
            key="cell-line"
            from={{ x: spot.x, y: box.t - v.pick(10, 6) }}
            to={{ x: spot.x, y: spot.y - v.pick(20, 13) }}
            free
            tone="teal"
            active
          />
          <Say
            key="cell-no"
            x={spot.x}
            y={box.t - v.pick(28, 19)}
            text={String(HAN.cell)}
            size={v.pick(22, 15)}
            mono
            tone="teal"
          />
          <Block
            key="han"
            {...spot}
            w={v.pick(38, 24)}
            h={v.pick(38, 24)}
            size={v.pick(23, 14)}
            mono={false}
            label={HAN.letter}
            tone="focus"
            lift
          />
        </>
      ) : null}
      {numbers.map((one, i) => (
        <Block
          key={`n-${i}`}
          x={spread(right.x, 2, v.pick(186, 126), i)}
          y={right.y}
          {...num}
          size={v.pick(34, 22)}
          label={one.on ? (seen.add ? hex(one.byte) : String(one.n)) : ""}
          sub={one.on ? (seen.add ? `${one.n} + ${SHIFT}` : one.name) : undefined}
          mono={seen.add}
          tone={one.on ? one.tone : "ghost"}
          lift={s.at === "add"}
        />
      ))}
      {s.at === "mix"
        ? [
            { label: "41", sub: "A", tone: "idle" as const },
            { label: hex(hi), sub: HAN.letter, tone: "active" as const },
            { label: hex(lo), sub: HAN.letter, tone: "teal" as const },
          ].map((one, i) => (
            <Block
              key={`mix-${i}`}
              {...mixed[i]}
              y={right.mix}
              h={v.pick(76, 50)}
              size={v.pick(28, 18)}
              label={one.label}
              sub={one.sub}
              tone={one.tone}
              from={i ? { x: spread(right.x, 2, v.pick(186, 126), i - 1), y: right.y } : undefined}
            />
          ))
        : null}
    </>
  );
}

function drawMissing(s: MissingState, v: StageView, ko: boolean) {
  const y = v.pick(
    { table: 96, letter: 206, bytes: 336, count: 456 },
    { table: 62, letter: 152, bytes: 262, count: 372 },
  );
  const pitch = v.pick(200, 92);
  return (
    <>
      <Pill
        key="table"
        x={v.cx}
        y={y.table}
        text={s.table}
        size={v.pick(24, 16)}
        mono
        tone={s.table === "CP949" ? "violet" : "active"}
      />
      {WORD.map((c, i) => {
        const x = spread(v.cx, WORD.length, pitch, i);
        const can = c.ks || s.table === "CP949";
        return (
          <Fragment key={c.letter}>
            <Wire
              key={`wire-${i}`}
              from={{ x, y: y.letter }}
              to={{ x, y: y.bytes }}
              arrow
              broken={s.written && !can}
              tone={can ? "active" : "danger"}
            />
            <Block
              key={`letter-${i}`}
              x={x}
              y={y.letter}
              w={v.pick(92, 60)}
              h={v.pick(76, 52)}
              size={v.pick(38, 25)}
              mono={false}
              label={c.letter}
              tone={c.ks ? "idle" : "focus"}
            />
            <Block
              key={`bytes-${i}`}
              x={x}
              y={y.bytes}
              w={v.pick(150, 80)}
              h={v.pick(66, 46)}
              size={v.pick(27, 16)}
              mono={can}
              label={s.written ? (can ? c.bytes.map(hex).join(" ") : ko ? "없음" : "none") : ""}
              tone={!s.written ? "ghost" : can ? (c.ks ? "active" : "violet") : "danger"}
              lift={s.written && !c.ks}
            />
          </Fragment>
        );
      })}
      {s.count ? (
        <Pill
          key="count"
          x={v.cx}
          y={y.count}
          text={`${COUNTS.ks.toLocaleString("en")} + ${COUNTS.more.toLocaleString("en")} = ${(COUNTS.ks + COUNTS.more).toLocaleString("en")}`}
          size={v.pick(24, 16)}
          mono
          tone="done"
        />
      ) : null}
    </>
  );
}

function drawShift(s: ShiftState, v: StageView, ko: boolean) {
  const y = v.pick({ name: 104, bytes: 176, letters: 372 }, { name: 92, bytes: 146, letters: 296 });
  const pitch = v.pick(100, 46);
  const cell = { w: v.pick(82, 38), h: v.pick(66, 46) };
  const xOf = (i: number) => spread(v.cx, STREAM.length, pitch, i);
  return (
    <>
      <Say
        key="name"
        x={v.cx}
        y={y.name}
        text={ko ? "받은 바이트" : "bytes received"}
        size={v.pick(20, 14)}
      />
      {pairs(s).map((pair, i) => {
        const first = s.lost + 2 * i;
        const x = (xOf(first) + xOf(first + pair.length - 1)) / 2;
        const letter = readPair(pair);
        const right = letter !== null && s.lost === 0;
        return (
          <Fragment key={i}>
            <Zone
              key={`pair-${i}`}
              x={x}
              y={y.bytes}
              w={(pair.length - 1) * pitch + cell.w + v.pick(12, 5)}
              h={cell.h + v.pick(20, 14)}
              tone={s.lost ? "danger" : "active"}
              on
            />
            {s.read ? (
              <Wire
                key={`wire-${s.lost}-${i}`}
                from={{ x, y: y.bytes + cell.h / 2 + v.pick(14, 10) }}
                to={{ x, y: y.letters - v.pick(50, 36) }}
                arrow
                free
                tone={right ? "done" : "danger"}
                active
              />
            ) : null}
            {s.read ? (
              <Block
                key={`letter-${s.lost}-${i}`}
                x={x}
                y={y.letters}
                w={v.pick(110, pair.length === 2 ? 70 : 38)}
                h={v.pick(84, 58)}
                size={v.pick(40, 26)}
                mono={false}
                label={letter ?? "?"}
                tone={right ? "done" : "danger"}
              />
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
          size={v.pick(26, 16)}
          label={i < s.lost ? "" : hex(b)}
          tone={i < s.lost ? "ghost" : i % 2 ? "teal" : "idle"}
        />
      ))}
    </>
  );
}

export default scene(
  { ko: "한글을 두 바이트에", en: "Korean in two bytes" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "grid"
      ? drawGrid(s, v, ko)
      : s.kind === "missing"
        ? drawMissing(s, v, ko)
        : drawShift(s, v, ko),
);
