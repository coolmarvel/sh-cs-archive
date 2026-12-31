"use client";

// 빼기로 시작하는 이름 (OS-026): 친 줄, 폴더의 이름, rm 이 받는 낱말을 위에서 아래로. 낱말 밑에 rm 이 무엇으로 읽는지 적는다.
import { scene, type StageView, type Tone } from "@/components/stage";
import { Typed, Words, rowsOf, wordsWidth, type Part } from "../the-shell-cuts-at-spaces/line";
import {
  HERE,
  LINES,
  describe,
  goneIn,
  isFolder,
  rolesOf,
  scenarios,
  wordsOf,
  type DashState,
  type Role,
} from "./frames";

const ROLE: Record<Exclude<Role, "command">, { ko: string; en: string }> = {
  option: { ko: "옵션", en: "options" },
  end: { ko: "옵션 끝", en: "end" },
  name: { ko: "이름", en: "name" },
};

function draw(s: DashState, v: StageView, ko: boolean) {
  const [top, mid, low] = rowsOf(v);
  const words = wordsOf(s);
  const roles = rolesOf(words);
  const gone = goneIn(s);
  const safe = s.way > 0;
  const read = s.step > 1;
  const list = words.map((text, i): Part => {
    const role = roles[i];
    const tone: Tone =
      role === "command"
        ? "violet"
        : read && role === "option"
          ? "danger"
          : read && role === "name" && safe
            ? "done"
            : "active";
    const fresh = s.step === 1 && role !== "command" && role !== "end";
    return {
      text,
      id: s.step ? text.replace("./", "") : text.endsWith("*") ? "star" : text,
      tone,
      lift: fresh || (s.step === 2 && text.endsWith("-rf")),
      foot: read && role !== "command" ? ROLE[role][ko ? "ko" : "en"] : undefined,
    };
  });
  const files = HERE.map((text): Part => {
    const lost = gone.includes(text);
    const kept = s.step > 2 && !lost;
    return {
      text,
      tone: kept ? (safe ? "done" : "danger") : "idle",
      gone: lost,
      lift: kept && (safe || s.step === 4),
      foot: isFolder(text) ? (ko ? "폴더" : "folder") : ko ? "파일" : "file",
    };
  });
  // 가장 긴 줄(별표를 편 낱말들)이 가운데에 온다
  const widest = wordsOf({ ...s, step: 1 }).map((text): Part => ({ text }));
  const x = v.cx - wordsWidth(widest, v) / 2;
  const title = s.step ? (ko ? "rm 이 받는 인자" : "what rm gets") : ko ? "낱말" : "words";
  return (
    <>
      <Typed
        key="typed"
        line={LINES[s.way]}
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
      <Words key="words" words={list} x={x} start y={low} title={title} />
    </>
  );
}

export default scene(
  { ko: "별표가 편 이름을 rm 이 옵션으로 읽기", en: "rm reading a name from the star as options" },
  { scenarios, describe },
  draw,
);
