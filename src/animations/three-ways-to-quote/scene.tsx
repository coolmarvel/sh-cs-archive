"use client";

// 작은따옴표, 큰따옴표, 역슬래시 (OS-026): 친 글을 칸으로, 셸이 만든 낱말을 상자로 놓는다.
import { Pill, Wire, scene, type StageView } from "@/components/stage";
import {
  Typed,
  Words,
  typedBox,
  typedWidth,
  wordBox,
  type Part,
} from "../the-shell-cuts-at-spaces/line";
import { args } from "../the-shell-cuts-at-spaces/shell";
import {
  APOSTROPHE,
  INSIDE,
  SHELL,
  WRAPS,
  closeWords,
  describe,
  madeOf,
  scenarios,
  waits,
  type CloseState,
  type InsideState,
  type QuoteState,
  type WrapState,
} from "./frames";

function drawWrap(s: WrapState, v: StageView) {
  const y = v.pick([124, 270, 416], [100, 230, 360]);
  const long = WRAPS[1];
  const box = typedBox(long, v, v.pick(400, 158));
  const wide = (line: string) => line.length * (box.w + box.near) - box.near;
  const road = { long: v.pick(92, 38), gap: v.pick(12, 5) };
  const outs = WRAPS.map((line) => args(line, SHELL));
  const room = outs.map((words) => {
    const { widths, near } = wordBox(
      words.map((text) => ({ text })),
      v,
      v.pick(380, 180),
    );
    return widths.reduce((a, b) => a + b, 0) + near * (words.length - 1);
  });
  const left = v.cx - (wide(long) + road.long + Math.max(...room)) / 2;
  const right = left + wide(long) + road.long;
  const tone = s.done ? "done" : "active";
  return (
    <>
      {WRAPS.map((line, i) => {
        const read = i < s.seen;
        const now = !s.done && i === s.seen - 1;
        return [
          read ? (
            <Wire
              key={`way-${i}`}
              from={{ x: left + wide(line) + road.gap, y: y[i] }}
              to={{ x: right - road.gap, y: y[i] }}
              arrow
              free
              tone={tone}
              active
            />
          ) : null,
          <Typed
            key={`typed-${i}`}
            id={`typed-${i}`}
            line={line}
            x={left}
            start
            y={y[i]}
            upto={read ? undefined : 0}
            max={wide(line)}
          />,
          read ? (
            <Words
              key={`word-${i}`}
              id={`word-${i}`}
              words={outs[i].map((text): Part => ({ text, tone, lift: now }))}
              x={right}
              start
              y={y[i]}
              max={v.pick(380, 180)}
            />
          ) : null,
        ];
      })}
    </>
  );
}

function drawInside(s: InsideState, v: StageView, ko: boolean) {
  const y = v.pick({ typed: 190, made: 356 }, { typed: 160, made: 300 });
  const x = v.cx - typedWidth(INSIDE, v) / 2;
  const ended = s.upto === INSIDE.length;
  const text = madeOf(s);
  return (
    <>
      <Typed
        key="typed"
        line={INSIDE}
        y={y.typed}
        upto={s.upto}
        title={ko ? "친 글" : "the typed text"}
      />
      {text ? (
        <Words
          key="made"
          words={[{ text, tone: ended ? "done" : "active", lift: !ended }]}
          x={x}
          start
          y={y.made}
          title={
            ko ? (ended ? "인자 하나" : "여기까지 만든 글") : ended ? "one argument" : "made so far"
          }
        />
      ) : null}
    </>
  );
}

function drawClose(s: CloseState, v: StageView, ko: boolean) {
  const y = v.pick({ typed: 150, words: 300, ask: 420 }, { typed: 126, words: 252, ask: 350 });
  const line = APOSTROPHE[s.line];
  const x = v.cx - typedWidth(APOSTROPHE[2], v) / 2;
  const waiting = waits(s);
  const whole = s.upto === line.length;
  const words = closeWords(s).map((text, i, all): Part => {
    const last = i === all.length - 1;
    const tone =
      i === 0 ? "violet" : waiting && last ? "danger" : whole && !waiting ? "done" : "active";
    return { text, tone };
  });
  const max = typedWidth(APOSTROPHE[2], v);
  const size = v.pick(19, 13);
  return (
    <>
      <Typed
        key={`typed-${s.line}`}
        line={line}
        x={x}
        start
        y={y.typed}
        upto={s.upto}
        max={(max / APOSTROPHE[2].length) * line.length}
        title={ko ? "친 줄" : "the typed line"}
      />
      <Words
        key={`words-${s.line}`}
        words={words}
        x={x}
        start
        y={y.words}
        title={
          ko
            ? waiting
              ? "마지막 낱말이 끝나지 않음"
              : "낱말"
            : waiting
              ? "the last word never ends"
              : "words"
        }
      />
      <Pill
        key="ask"
        x={v.cx}
        y={y.ask}
        size={size}
        text={
          waiting
            ? ko
              ? "닫는 따옴표를 기다리는 중"
              : "waiting for the closing quote"
            : whole
              ? ko
                ? "실행한다"
                : "runs"
              : ko
                ? "읽는 중"
                : "still reading"
        }
        tone={waiting ? "danger" : whole ? "done" : "idle"}
      />
    </>
  );
}

export default scene(
  { ko: "따옴표마다 셸이 읽는 글자", en: "What the shell still reads inside each kind of quote" },
  { scenarios, describe },
  (s: QuoteState, v, ko) =>
    s.kind === "wrap"
      ? drawWrap(s, v)
      : s.kind === "inside"
        ? drawInside(s, v, ko)
        : drawClose(s, v, ko),
);
