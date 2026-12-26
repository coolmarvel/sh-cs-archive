import { describe, expect, it } from "vitest";
import { attach, dots, fullPath, separators, trimEnds } from "../windows-path-kinds/model";
import {
  ALLOWED,
  CLEAN,
  GIVEN,
  PLACES,
  RAW,
  joined,
  pile,
  pileText,
  scenarios,
  type CheckState,
  type StackState,
  type StepsState,
} from "./frames";

describe("경로를 다듬는 다섯 단계 (OS-003, CASE-511)", () => {
  it("장면의 글자는 모형이 단계마다 낸 글자와 같다", () => {
    const shown = scenarios("ko")[0].frames.map((f) => f.state as StepsState);
    const two = attach(GIVEN, PLACES);
    const three = separators(two);
    const four = dots(three);
    expect(shown.map((s) => joined(s.parts))).toEqual([
      GIVEN,
      GIVEN,
      two,
      three,
      three, // 지울 조각을 표시한 때
      four,
      trimEnds(four),
    ]);
    expect(joined(shown.at(-1)!.parts)).toBe("C:\\Users\\Public\\notes.txt");
  });

  it("쌓아서 셈한 결과가 모형과 같고, 뿌리 아래로는 내려가지 않는다", () => {
    for (const path of [
      "C:\\logs\\..\\..\\a.txt",
      "\\\\server\\share\\..\\..\\x.txt",
      "\\\\server\\share\\docs\\..\\..\\x.txt",
      "C:\\a\\b\\..\\c",
    ])
      expect(pileText(pile(path).at(-1)!)).toBe(dots(path));
    const stack = scenarios("ko")[1].frames.map((f) => f.state as StackState);
    expect(stack.map(pileText)).toEqual([
      "C:\\",
      "C:\\logs",
      "C:\\",
      "C:\\",
      "C:\\a.txt",
      "\\\\server\\share\\x.txt",
    ]);
    expect(stack.map((s) => s.blocked)).toEqual([false, false, false, true, false, false]);
  });

  it("검사는 다듬은 글자에 해야 폴더 밖을 잡는다", () => {
    expect(RAW.startsWith(ALLOWED)).toBe(true);
    expect(CLEAN).toBe(fullPath(RAW, PLACES));
    expect(CLEAN).toBe("C:\\secret.txt");
    expect(CLEAN.startsWith(ALLOWED)).toBe(false);
    const check = scenarios("ko")[2].frames.map((f) => f.state as CheckState);
    for (const s of check)
      if (s.passed !== null)
        expect(s.passed).toBe((s.order === "raw" ? RAW : CLEAN).startsWith(ALLOWED));
  });
});
