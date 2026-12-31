"use client";

// 별표에 걸리는 이름이 없으면 (OS-026): 친 줄, 폴더의 이름, 명령이 받는 것을 위에서 아래로. find 는 폴더마다의 답을 표로 견준다.
import { Board, Pill, scene, type BoardRow, type StageView } from "@/components/stage";
import { Typed, Words, rowsOf, typedWidth, type Part } from "../the-shell-cuts-at-spaces/line";
import { args } from "../the-shell-cuts-at-spaces/shell";
import {
  FIND,
  FOLDERS,
  HERE,
  LOOP,
  REMOVE,
  describe,
  findRow,
  missing,
  scenarios,
  turnsOf,
  type EmptyState,
  type FindState,
  type LoopState,
  type NoneState,
} from "./frames";

/** 세 줄의 오른쪽 아래에 적는 답 */
function Answer({
  v,
  x,
  text,
  tone,
}: {
  v: StageView;
  x: number;
  text: string;
  tone: "idle" | "danger" | "done";
}) {
  return <Pill key="answer" x={x} y={rowsOf(v)[2]} size={v.pick(19, 13)} text={text} tone={tone} />;
}

function drawNone(s: NoneState, v: StageView, ko: boolean) {
  const [top, mid, low] = rowsOf(v);
  const files = HERE.map((text): Part => ({
    text,
    tone: "idle",
    dim: s.step > 0,
  }));
  const wide = v.pick(640, 330);
  const x = v.cx - wide / 2;
  const [command, star] = args(REMOVE, { names: HERE });
  const words: Part[] = [
    { text: command, tone: "violet" },
    { text: star, tone: s.step === 3 ? "danger" : "active", lift: s.step === 2 },
  ];
  const says = [
    ko ? "아직 견주지 않음" : "not compared yet",
    ko ? "걸린 이름 없음" : "no name fits",
    ko ? "친 그대로 건넴" : "handed over as typed",
    ko ? "그런 파일이 없음" : "no such file",
  ];
  return (
    <>
      <Typed
        key="typed"
        line={REMOVE}
        x={x}
        start
        y={top}
        title={ko ? "친 줄" : "the typed line"}
      />
      <Words
        key="files"
        id="file"
        words={files}
        x={x}
        start
        y={mid}
        title={ko ? "폴더에 있는 것" : "in the folder"}
      />
      <Words
        key="words"
        words={words}
        x={x}
        start
        y={low}
        title={s.step < 2 ? (ko ? "낱말" : "words") : ko ? "rm 이 받는 인자" : "what rm gets"}
      />
      <Answer
        v={v}
        x={x + wide - v.pick(110, 72)}
        text={says[s.step]}
        tone={s.step === 3 ? "danger" : "idle"}
      />
    </>
  );
}

function drawLoop(s: LoopState, v: StageView, ko: boolean) {
  const [top, mid, low] = rowsOf(v);
  const lost = missing(s);
  const wide = v.pick(640, 330);
  const x = v.cx - wide / 2;
  const files = s.names.map((text): Part => ({ text, tone: lost ? "idle" : "done", dim: lost }));
  const turns = turnsOf(s).map((text): Part => ({
    text,
    tone: s.step === 1 ? "danger" : lost ? "active" : "done",
    lift: s.step === 0,
    dim: s.step === 2,
  }));
  const n = turns.length;
  const says = [
    ko ? `${n === 1 ? "한" : "두"} 번 돈다` : n === 1 ? "runs once" : "runs twice",
    ko ? "압축할 파일이 없음" : "nothing to compress",
    ko ? "없으니 건너뛴다" : "missing, so skipped",
  ];
  return (
    <>
      <Typed
        key="typed"
        line={LOOP}
        x={x}
        start
        y={top}
        title={ko ? "친 줄의 앞부분" : "start of the typed line"}
      />
      <Words
        key="files"
        id={lost ? "text" : "log"}
        words={files}
        x={x}
        start
        y={mid}
        title={ko ? "폴더에 있는 것" : "in the folder"}
      />
      <Words
        key="turns"
        id={lost ? "star" : "turn"}
        words={turns}
        x={x}
        start
        y={low}
        title={ko ? "f 에 들어갈 값" : "values for f"}
      />
      <Answer
        v={v}
        x={x + wide - v.pick(110, 72)}
        text={says[s.step]}
        tone={s.step === 1 ? "danger" : s.step === 2 || !lost ? "done" : "idle"}
      />
    </>
  );
}

function drawFind(s: FindState, v: StageView, ko: boolean) {
  const quoted = s.rows === 4;
  const line = quoted ? FIND.quoted : FIND.bare;
  const max = v.pick(740, 340);
  const unit = (typedWidth(FIND.quoted, v, max) + v.pick(4, 3)) / FIND.quoted.length;
  const x = v.cx - typedWidth(FIND.quoted, v, max) / 2;
  const size = v.pick(21, 13);
  const cols = v.pick([230, 270, 330], [104, 116, 154]);
  const rows = Array.from({ length: s.rows }, (_, i): BoardRow => {
    const { gets, found } = findRow(i);
    const total = FOLDERS[Math.min(i, 2)].length + 1;
    const all = found?.length === total;
    const names = FOLDERS[Math.min(i, 2)].join(", ");
    const n = found?.length;
    const count = ko ? `${total}개 가운데 ${n}개` : `${n} of ${total}`;
    const result = found ? count : ko ? "오류" : "error";
    return {
      key: `row-${i}`,
      cells: [names || (ko ? "없음" : "none"), gets.join(" "), result],
      tone: all ? "done" : "danger",
      lift: i === s.rows - 1,
    };
  });
  return (
    <>
      <Typed
        key={`typed-${quoted}`}
        line={line}
        x={x}
        start
        y={v.pick(112, 84)}
        max={unit * line.length}
        title={ko ? "친 줄" : "the typed line"}
      />
      <Board
        key="board"
        x={v.cx}
        y={v.pick(350, 286)}
        cols={[
          { label: ko ? "지금 폴더의 .txt" : ".txt files here", w: cols[0] },
          { label: ko ? "find 에 가는 것" : "what find gets", w: cols[1] },
          { label: ko ? "찾은 것" : "found", w: cols[2] },
        ]}
        rows={rows}
        slots={4}
        size={size}
      />
    </>
  );
}

export default scene(
  { ko: "별표에 걸리는 이름이 없을 때", en: "When no name fits the star" },
  { scenarios, describe },
  (s: EmptyState, v, ko) =>
    s.kind === "none"
      ? drawNone(s, v, ko)
      : s.kind === "loop"
        ? drawLoop(s, v, ko)
        : drawFind(s, v, ko),
);
