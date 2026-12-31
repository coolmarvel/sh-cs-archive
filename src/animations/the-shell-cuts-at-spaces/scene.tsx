"use client";

// 셸은 빈칸에서 끊는다 (OS-026): 친 줄을 칸으로 놓고, 끊은 낱말을 아래에, cp 가 찾는 폴더를 맨 아래에 둔다.
import { Wire, scene, type StageView } from "@/components/stage";
import { Typed, Words, rowsOf, typedBox, typedWidth, wordBox, type Part } from "./line";
import {
  NAME,
  WAYS,
  describe,
  lineOf,
  scenarios,
  wordsOf,
  type CutState,
  type StickState,
  type WordsState,
} from "./frames";

function drawCut(s: CutState, v: StageView, ko: boolean) {
  const [top, mid, low] = rowsOf(v);
  const line = lineOf(s);
  const x = v.cx - typedWidth(line, v) / 2;
  const words = s.upto ? wordsOf(s) : [];
  const whole = s.upto === line.length;
  const fresh = line[s.upto - 1] !== '"' || s.upto > 4;
  const parts = words.map((text, i): Part => {
    const file = i > 0 && i < words.length - 1;
    const tone =
      whole && i === 0 ? "violet" : s.ran && file ? (s.quoted ? "done" : "danger") : "active";
    return { text, tone, lift: !whole && fresh && i === words.length - 1 };
  });
  const n = words.length;
  const name = whole
    ? ko
      ? `cp 가 받는 인자 ${n - 1}개`
      : `cp gets ${n - 1} arguments`
    : ko
      ? `끊은 낱말 ${n}개`
      : `${n} ${n === 1 ? "word" : "words"} so far`;
  const files: Part[] = [
    { text: NAME, tone: s.ran && s.quoted ? "done" : "idle" },
    { text: "backup/", tone: "idle" },
  ];
  return (
    <>
      <Typed
        key="typed"
        line={line}
        y={top}
        upto={s.upto}
        title={ko ? "친 줄" : "the typed line"}
      />
      {n ? <Words key="words" words={parts} x={x} start y={mid} title={name} /> : null}
      <Words
        key="files"
        id="file"
        words={files}
        x={x}
        start
        y={low}
        title={ko ? "폴더에 있는 것" : "in the folder"}
      />
    </>
  );
}

function drawStick(s: StickState, v: StageView) {
  const top = v.pick(124, 100);
  const gap = v.pick(146, 130);
  const box = typedBox(WAYS[0], v, v.pick(520, 214));
  const wide = (way: string) => way.length * (box.w + box.near) - box.near;
  const road = { long: v.pick(96, 44), gap: v.pick(12, 6) };
  const [result] = wordBox([{ text: NAME }], v).widths;
  const left = v.cx - (wide(WAYS[0]) + road.long + result) / 2;
  const right = left + wide(WAYS[0]) + road.long;
  const tone = s.same ? "done" : "active";
  return (
    <>
      {WAYS.map((way, i) => {
        const y = top + gap * i;
        const read = i < s.tried;
        return [
          read ? (
            <Wire
              key={`way-${i}`}
              from={{ x: left + wide(way) + road.gap, y }}
              to={{ x: right - road.gap, y }}
              arrow
              free
              tone={tone}
              active
            />
          ) : null,
          <Typed
            key={`typed-${i}`}
            id={`typed-${i}`}
            line={way}
            x={left}
            start
            y={y}
            upto={read ? undefined : 0}
            max={wide(way)}
          />,
          <Words
            key={`word-${i}`}
            id={`word-${i}`}
            words={[
              read
                ? { text: NAME, tone, lift: !s.same && i === s.tried - 1 }
                : { text: "", tone: "ghost" },
            ]}
            width={result}
            x={right}
            start
            y={y}
          />,
        ];
      })}
    </>
  );
}

export default scene(
  { ko: "셸이 친 줄을 낱말로 나누기", en: "The shell cutting a typed line into words" },
  { scenarios, describe },
  (s: WordsState, v, ko) => (s.kind === "cut" ? drawCut(s, v, ko) : drawStick(s, v)),
);
