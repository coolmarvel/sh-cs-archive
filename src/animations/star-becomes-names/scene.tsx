"use client";

// 별표는 셸이 이름으로 바꾼다 (OS-026): 친 줄, 폴더의 이름, 프로그램이 받는 인자를 위에서 아래로 놓는다.
import { scene, type StageView } from "@/components/stage";
import {
  Typed,
  Words,
  rowsOf,
  typedWidth,
  wordsWidth,
  type Part,
} from "../the-shell-cuts-at-spaces/line";
import { args } from "../the-shell-cuts-at-spaces/shell";
import {
  FIND,
  ROOMS,
  describe,
  foundIn,
  hitsOf,
  lineOf,
  namesOf,
  scenarios,
  wordsOf,
  type FindState,
  type MatchState,
  type StarState,
} from "./frames";

function drawMatch(s: MatchState, v: StageView, ko: boolean) {
  const [top, mid, low] = rowsOf(v);
  const hits = hitsOf(s);
  const files = namesOf(s).map((text, i): Part => {
    const hit = i < s.seen && hits.includes(text);
    if (s.ran) return { text, tone: "idle", gone: hit };
    return {
      text,
      tone: hit ? "done" : "idle",
      dim: i < s.seen && !hit,
      lift: !s.put && hit && i === s.seen - 1,
    };
  });
  const x = v.cx - wordsWidth(files, v) / 2;
  const [command, ...rest] = wordsOf(s);
  const words: Part[] = [
    { text: command, tone: "violet" },
    ...rest.map((text): Part => ({
      text,
      id: s.put ? text : "star",
      tone: s.put ? "done" : "active",
      lift: s.put && !s.ran,
    })),
  ];
  const gets = ko
    ? `${command} ${command === "rm" ? "이" : "가"} 받는 인자`
    : `what ${command} gets`;
  return (
    <>
      <Typed
        key="typed"
        line={lineOf(s)}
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
        title={s.put ? gets : ko ? "낱말" : "words"}
      />
    </>
  );
}

function drawFind(s: FindState, v: StageView, ko: boolean) {
  const [top, mid, low] = rowsOf(v);
  const x = v.cx - typedWidth(FIND, v) / 2;
  const words = args(FIND).map((text, i): Part => ({
    text,
    tone: i === 0 ? "violet" : "active",
    lift: s.step === 1 && i === 3,
  }));
  const rooms = ROOMS.map(({ files }, k) =>
    files.map((text): Part => {
      const seen = s.step >= k + 2;
      const hit = foundIn(k as 0 | 1).some((name) => name === text);
      return {
        text,
        tone: seen && hit ? "done" : "idle",
        dim: seen && !hit,
        lift: s.step === k + 2 && hit,
      };
    }),
  );
  const second = x + wordsWidth(rooms[0], v) + v.pick(70, 40);
  return (
    <>
      <Typed key="typed" line={FIND} y={top} title={ko ? "친 줄" : "the typed line"} />
      {s.step ? (
        <Words
          key="words"
          words={words}
          x={x}
          start
          y={mid}
          title={ko ? "find 가 받는 인자" : "what find gets"}
        />
      ) : null}
      <Words
        key="here"
        id="here"
        words={rooms[0]}
        x={x}
        start
        y={low}
        title={ko ? "지금 폴더" : "current folder"}
      />
      <Words
        key="sub"
        id="sub"
        words={rooms[1]}
        x={second}
        start
        y={low}
        title={ko ? "sub 폴더" : "folder sub"}
      />
    </>
  );
}

export default scene(
  { ko: "별표를 폴더의 이름과 견주기", en: "Comparing a star with the names in a folder" },
  { scenarios, describe },
  (s: StarState, v, ko) => (s.kind === "match" ? drawMatch(s, v, ko) : drawFind(s, v, ko)),
);
