"use client";

// 변수를 펼치면 다시 나뉜다 (OS-026): 친 줄과 변수, 셸이 만든 낱말, 폴더의 파일을 위에서 아래로 놓는다.
import { Block, Pill, scene, type StageView } from "@/components/stage";
import {
  Title,
  Typed,
  Words,
  typedWidth,
  wordBox,
  type Part,
  rowsOf,
} from "../the-shell-cuts-at-spaces/line";
import {
  FILE,
  FOLDER,
  askLine,
  askWords,
  describe,
  goneOf,
  lineOf,
  scenarios,
  wordsOf,
  type AskState,
  type RemoveState,
  type SplitState,
} from "./frames";

/** 변수 하나. 이름표 아래에 값을 담은 상자 */
function Variable({
  x,
  y,
  w,
  h,
  name,
  value,
  size,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
  value: string;
  size: number;
}) {
  return (
    <>
      <Title key="value-title" x={x - w / 2} y={y} h={h} text={name} />
      <Block
        key="value"
        x={x}
        y={y}
        w={w}
        h={h}
        size={size}
        label={value}
        tone={value ? "teal" : "ghost"}
      />
    </>
  );
}

function drawRemove(s: RemoveState, v: StageView, ko: boolean) {
  const [top, mid, low] = rowsOf(v);
  const line = lineOf(s);
  const long = lineOf({ quoted: true });
  const max = v.pick(396, 176);
  const unit = (typedWidth(long, v, max) + v.pick(4, 3)) / long.length;
  const value = wordBox([{ text: FILE }], v);
  const gap = v.pick(120, 60);
  const wide = typedWidth(long, v, max) + gap + value.widths[0];
  const x = v.cx - wide / 2;
  const words = wordsOf(s);
  const done = s.step === 4;
  const names = ko
    ? ["", "낱말", "값을 넣은 낱말", "rm 이 받는 인자", "rm 이 받는 인자"]
    : ["", "words", "words, value put in", "what rm gets", "what rm gets"];
  const parts = words.map((text, i): Part => {
    const tone =
      i === 0 ? "violet" : done ? (s.quoted ? "done" : "danger") : s.step === 2 ? "teal" : "active";
    return { text, tone, lift: i > 0 && s.step === 3 };
  });
  const gone = goneOf(s);
  const files = FOLDER.map((text): Part => ({ text, tone: "idle", gone: gone.includes(text) }));
  return (
    <>
      <Typed
        key="typed"
        line={line}
        x={x}
        start
        y={top}
        upto={s.step ? undefined : 0}
        max={unit * line.length}
        title={ko ? "친 줄" : "the typed line"}
      />
      <Variable
        x={x + wide - value.widths[0] / 2}
        y={top}
        w={value.widths[0]}
        h={v.pick(58, 40)}
        size={value.size}
        name={ko ? "file 의 값" : "value of file"}
        value={FILE}
      />
      {s.step ? (
        <Words key="words" words={parts} x={x} start y={mid} title={names[s.step]} />
      ) : null}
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

function drawAsk(s: AskState, v: StageView, ko: boolean) {
  const [top, mid, low] = rowsOf(v);
  const line = askLine(s);
  const long = askLine({ quoted: true });
  const max = v.pick(740, 300);
  const unit = (typedWidth(long, v, max) + v.pick(4, 3)) / long.length;
  const w = v.pick(88, 58);
  const wide = typedWidth(long, v, max) + v.pick(40, 14) + w;
  const x = v.cx - wide / 2;
  const failed = s.step === 2 && !s.quoted;
  const says =
    s.step < 2
      ? ko
        ? "아직 견주지 않음"
        : "nothing compared yet"
      : failed
        ? ko
          ? "오류: 견줄 것이 없음"
          : "error: nothing to compare"
        : ko
          ? "답: 다르다"
          : "result: they differ";
  const parts = askWords(s).map((text, i): Part => ({
    text,
    tone: i === 0 ? "violet" : text === "" ? "teal" : failed ? "danger" : "active",
    lift: s.step === 1 && text === "",
  }));
  return (
    <>
      <Typed
        key={`typed-${s.quoted}`}
        line={line}
        x={x}
        start
        y={top}
        max={unit * line.length}
        title={ko ? "친 줄" : "the typed line"}
      />
      <Variable
        x={x + wide - w / 2}
        y={top}
        w={w}
        h={v.pick(58, 40)}
        size={v.pick(25, 14)}
        name="answer"
        value=""
      />
      <Words
        key={`words-${s.quoted}`}
        words={parts}
        x={x}
        start
        y={mid}
        title={
          s.step
            ? ko
              ? `[ 가 받는 인자 ${parts.length - 1}개`
              : `[ gets ${parts.length - 1} arguments`
            : ko
              ? "낱말"
              : "words"
        }
      />
      <Pill
        key="says"
        x={v.cx}
        y={low - v.pick(20, 14)}
        size={v.pick(19, 13)}
        text={says}
        tone={s.step < 2 ? "idle" : failed ? "danger" : "done"}
      />
    </>
  );
}

export default scene(
  { ko: "값을 넣은 뒤에 한 번 더 끊기", en: "Cutting once more after the value is put in" },
  { scenarios, describe },
  (s: SplitState, v, ko) => (s.kind === "remove" ? drawRemove(s, v, ko) : drawAsk(s, v, ko)),
);
