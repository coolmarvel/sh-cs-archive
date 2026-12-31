"use client";

// 인자를 그대로 나르기 (OS-026): 가진 낱말을 맨 위에 두고, 꺼내는 줄마다 어떤 낱말들이 되는지 아래로 놓는다. 파이프는 지나가는 글자를 한 칸씩 보인다.
import { Cells, scene, type Cell, type StageView } from "@/components/stage";
import { Title, Words, wordsWidth, type Part } from "../the-shell-cuts-at-spaces/line";
import {
  CODE,
  FOUND,
  cutsAt,
  describe,
  scenarios,
  streamOf,
  taken,
  wordsOf,
  type CarryState,
  type PassState,
  type PipeState,
} from "./frames";

/** 줄 n 개를 세로 가운데에 놓을 때 i 번째 상자의 높이. 이름이 상자 위에 붙는 만큼 내려 둔다 */
const rowY = (v: StageView, n: number, i: number) => {
  const pitch = n > 3 ? v.pick(112, 92) : v.pick(140, 118);
  return v.cy + v.pick(14, 10) + (i - (n - 1) / 2) * pitch;
};

const judged = (words: readonly string[], given: readonly string[]): Part[] => [
  { text: "ls", tone: "violet" },
  ...words.map((text): Part => ({ text, tone: given.includes(text) ? "done" : "danger" })),
];

function drawPass(s: PassState, v: StageView, ko: boolean) {
  const array = s.kind === "array";
  const n = array ? 3 : 4;
  const widest = judged(taken("bare", array ? ["-l", "my dir"] : ["my file.txt", "b.txt"]), []);
  const x = v.cx - wordsWidth(widest, v) / 2;
  const name = array
    ? ko
      ? "배열 opts"
      : "the array opts"
    : ko
      ? "스크립트가 받은 인자"
      : "what the script was given";
  const given: Part[] = s.given.length
    ? s.given.map((text) => ({
        text,
        tone: "active",
        lift: s.made !== undefined && text === s.given.at(-1),
      }))
    : [{ text: "", tone: "ghost", id: "none" }];
  return (
    <>
      <Words
        key="given"
        id="given"
        words={given}
        x={x}
        start
        y={rowY(v, n, 0)}
        title={s.made ?? name}
        code={!!s.made}
      />
      {s.ways.map((way, i) => (
        <Words
          key={`way-${way}`}
          id={`way-${way}`}
          words={judged(taken(way, s.given), s.given).map((part, k) => ({
            ...part,
            lift: s.given.length > 0 && i === s.ways.length - 1 && k > 0,
          }))}
          x={x}
          start
          y={rowY(v, n, i + 1)}
          title={CODE[s.kind][way]}
          code
        />
      ))}
    </>
  );
}

function drawPipe(s: PipeState, v: StageView, ko: boolean) {
  const stream = streamOf(s);
  const wide = v.pick(34, 13);
  const sign = v.pick(44, 21);
  const near = v.pick(4, 3);
  const cells = stream.map((char): Cell => ({
    label: char === " " ? "" : char,
    w: char.length > 1 ? sign : wide,
    tone: s.step < 2 ? "idle" : cutsAt(char, s) ? "ghost" : "active",
  }));
  const total = cells.reduce((sum, { w = wide }) => sum + w + near, -near);
  const x = v.cx - total / 2;
  const h = v.pick(58, 40);
  const words = judged(wordsOf(s), FOUND);
  return (
    <>
      <Words
        key="found"
        id="found"
        words={FOUND.map((text): Part => ({ text, tone: "idle" }))}
        x={x}
        start
        y={rowY(v, 3, 0)}
        title={`find . -name '*.txt'${s.zero ? " -print0" : ""}`}
        code
      />
      {s.step ? (
        <Title
          key="stream-title"
          x={x}
          y={rowY(v, 3, 1)}
          h={h}
          text={ko ? "파이프를 지나는 글" : "the text in the pipe"}
        />
      ) : null}
      {s.step ? (
        <Cells
          key="stream"
          id={s.zero ? "zero" : "line"}
          x={x}
          start
          y={rowY(v, 3, 1)}
          w={wide}
          near={near}
          h={h}
          size={v.pick(23, 12)}
          cells={cells}
        />
      ) : null}
      {s.step === 2 ? (
        <Words
          key="words"
          id="words"
          words={words}
          x={x}
          start
          y={rowY(v, 3, 2)}
          title={s.zero ? "xargs -0 ls" : "xargs ls"}
          code
        />
      ) : null}
    </>
  );
}

export default scene(
  { ko: "낱말 여럿을 나뉘지 않게 넘기기", en: "Passing several words on without splitting them" },
  { scenarios, describe },
  (s: CarryState, v, ko) => (s.kind === "pipe" ? drawPipe(s, v, ko) : drawPass(s, v, ko)),
);
