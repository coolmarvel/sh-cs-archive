"use client";

// 같은 바이트, 나라마다 다른 글자 (NET-025): 반으로 나눈 표 셋, 같은 낱말의 표 셋, 두 글자를 찾아보는 표.
import { Fragment } from "react";
import { Block, Board, Say, Wire, scene, spread, type StageView } from "@/components/stage";
import { byteIn, codePoint, decode, hex } from "@/lib/bytes";
import {
  PAIR,
  RUSSIAN,
  TABLES,
  WORD,
  describe,
  letterIn,
  scenarios,
  wordIn,
  type HalfState,
  type MixState,
  type WordState,
} from "./frames";

const TONES = ["violet", "teal", "focus"] as const;

function drawHalf(s: HalfState, v: StageView, ko: boolean) {
  const shown = Math.max(1, s.filled);
  const w = v.pick(240, 110);
  const pitch = v.pick(290, 124);
  const y = v.pick(
    { name: 104, first: 166, rest: 262, letter: 400 },
    { name: 96, first: 148, rest: 232, letter: 350 },
  );
  const h = v.pick(84, 74);
  const half = s.byte === null ? null : s.byte < 0x80 ? "first" : "rest";
  return (
    <>
      {TABLES.slice(0, shown).map((t, i) => {
        const x = shown === 1 ? v.cx : spread(v.cx, 3, pitch, i);
        const tone = TONES[i];
        // 앞의 절반에서 나온 글자의 선은 흐려진 뒤의 절반을 옆으로 비켜 간다
        const side = x + w / 2 + v.pick(20, 6.5);
        return (
          <Fragment key={t.label}>
            {half ? (
              <Wire
                key={`out-${half}-${i}`}
                from={{ x, y: y[half] }}
                to={{ x, y: y.letter }}
                bend={
                  half === "first"
                    ? [
                        { x: side, y: y.first },
                        { x: side, y: y.letter },
                      ]
                    : undefined
                }
                arrow
                tone={half === "first" ? "active" : tone}
                active
              />
            ) : null}
            <Say
              key={`name-${i}`}
              x={x}
              y={y.name}
              text={s.filled ? t.name : ko ? "한 바이트의 표" : "one-byte table"}
              size={v.pick(21, 14)}
            />
            <Block
              key={`first-${i}`}
              x={x}
              y={y.first}
              w={w}
              h={h}
              size={v.pick(24, 16)}
              mono={false}
              label="ASCII"
              sub="00 ~ 7F"
              tone="active"
              lift={half === "first"}
              dim={half === "rest"}
            />
            <Block
              key={`rest-${i}`}
              x={x}
              y={y.rest}
              w={w}
              h={h}
              size={v.pick(24, 16)}
              mono={false}
              label={s.filled ? t.sample : ""}
              sub={s.filled ? "80 ~ FF" : undefined}
              tone={s.filled ? tone : "ghost"}
              lift={half === "rest"}
              dim={half === "first"}
            />
            {s.byte === null ? null : (
              <Block
                key={`letter-${i}`}
                x={x}
                y={y.letter}
                w={v.pick(84, 56)}
                h={v.pick(66, 46)}
                size={v.pick(32, 22)}
                mono={false}
                label={letterIn(t, s.byte)}
                sub={hex(s.byte)}
                tone={half === "first" ? "active" : tone}
              />
            )}
          </Fragment>
        );
      })}
    </>
  );
}

function drawWord(s: WordState, v: StageView, ko: boolean) {
  const sent = wordIn("windows-1251");
  const y = v.pick({ word: 92, board: 272, read: 456 }, { word: 62, board: 200, read: 372 });
  return (
    <>
      <Block
        key="word"
        x={v.cx}
        y={y.word}
        w={v.pick(150, 96)}
        h={v.pick(70, 48)}
        size={v.pick(34, 22)}
        mono={false}
        label={WORD}
        tone="active"
        lift={s.written === 0}
      />
      <Board
        key="tables"
        x={v.cx}
        y={y.board}
        size={v.pick(22, 15)}
        slots={3}
        cols={[
          { label: ko ? "표" : "table", w: v.pick(280, 170) },
          { label: ko ? "바이트" : "bytes", w: v.pick(200, 130) },
        ]}
        rows={RUSSIAN.slice(0, s.written).map((t) => ({
          key: t.label,
          cells: [t.name, wordIn(t.label).map(hex).join(" ")],
          tone: s.reader && t.label === "windows-1251" ? "violet" : undefined,
          lift: Boolean(s.reader) && t.label === "windows-1251",
        }))}
      />
      {s.reader ? (
        <Block
          key={`read-${s.reader}`}
          x={v.cx}
          y={y.read}
          w={v.pick(330, 240)}
          h={v.pick(76, 54)}
          size={v.pick(32, 21)}
          mono={false}
          label={decode(sent, s.reader)}
          sub={
            ko
              ? `C4 E0 을 ${s.reader === "koi8-r" ? "KOI8-R" : s.reader} 로 읽음`
              : `C4 E0 read as ${s.reader === "koi8-r" ? "KOI8-R" : s.reader}`
          }
          tone={s.reader === "windows-1251" ? "done" : "danger"}
        />
      ) : null}
    </>
  );
}

function drawMix(s: MixState, v: StageView, ko: boolean) {
  const none = ko ? "없음" : "none";
  const rows = [
    ...TABLES.slice(0, s.tried).map((t) => ({
      key: t.label,
      cells: [
        t.name,
        ...PAIR.map((c) => {
          const b = byteIn(c, t.label);
          return b === null ? none : hex(b);
        }),
      ],
      tone: "danger" as const,
    })),
    ...(s.unicode
      ? [
          {
            key: "unicode",
            cells: [ko ? "유니코드" : "Unicode", ...PAIR.map(codePoint)],
            tone: "done" as const,
            lift: true,
          },
        ]
      : []),
  ];
  return (
    <Board
      key="mix"
      x={v.cx}
      y={v.cy}
      size={v.pick(25, 15.5)}
      slots={4}
      cols={[
        { label: ko ? "표" : "table", w: v.pick(280, 150) },
        ...PAIR.map((c) => ({ label: c, w: v.pick(190, 100) })),
      ]}
      rows={rows}
    />
  );
}

export default scene(
  { ko: "같은 바이트, 나라마다 다른 글자", en: "One byte, a different letter in each country" },
  { scenarios, describe },
  (s, v, ko) =>
    s.kind === "half"
      ? drawHalf(s, v, ko)
      : s.kind === "word"
        ? drawWord(s, v, ko)
        : drawMix(s, v, ko),
);
