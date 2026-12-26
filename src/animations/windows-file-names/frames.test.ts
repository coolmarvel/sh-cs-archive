import { describe, expect, it } from "vitest";
import { ODD, scenarios, type GatesState, type SkipState } from "./frames";
import { judge } from "./model";

describe("파일 이름이 지나는 관문 (OS-003, CASE-512)", () => {
  // 윈도우 10 Pro 22H2(19045)에서 CreateFile 로 만들어 본 결과 (2026-12-26)
  it.each([
    ["a?b.txt", "error"],
    ["a*b.txt", "error"],
    ['a"b.txt', "error"],
    ["a<b.txt", "error"],
    ["a|b.txt", "error"],
    ["a\tb.txt", "error"],
    ["NUL.txt", "device"],
    ["aux.h", "device"],
    ["CON", "device"],
    ["COM1.log", "device"],
    ["NUL.", "device"],
    ["NUL .txt", "device"],
    // 장치 이름을 먼저 본다
    ["NUL.a?b", "device"],
    ["NUL?.txt", "error"],
    ["a?b.", "error"],
    ["COM0.txt", "created"],
    [".temp", "created"],
    ["a.b.c", "created"],
  ])("%s 는 진짜 윈도우에서와 같이 %s", (name, outcome) => {
    expect(judge(name, []).outcome).toBe(outcome);
  });

  it("끝의 마침표와 공백은 잘리고, 있는 이름은 대소문자가 달라도 그 파일이다", () => {
    expect(judge("notes.", []).trimmed).toBe("notes");
    expect(judge("notes ", []).trimmed).toBe("notes");
    expect(judge("REPORT.TXT", ["report.txt"])).toMatchObject({
      outcome: "opened",
      same: "report.txt",
    });
  });

  it("이름 다섯의 결과와 폴더", () => {
    const states = scenarios("ko")[0].frames.map((f) => f.state as GatesState);
    expect(states.map((s) => [s.asked, s.verdict.outcome, s.folder.join(" ")])).toEqual([
      ["plan.txt", "created", "plan.txt"],
      ["NUL.txt", "device", "plan.txt"],
      ["notes.", "created", "plan.txt notes"],
      ["plan?.txt", "error", "plan.txt notes"],
      ["PLAN.TXT", "opened", "plan.txt notes"],
    ]);
  });

  it("다듬기를 건너뛴 파일은 건너뛰어야만 닿는다", () => {
    const states = scenarios("ko")[1].frames.map((f) => f.state as SkipState);
    for (const [i, s] of states.entries()) {
      expect(s.looked).toBe(s.raw ? ODD : "notes");
      // 만들 때가 아니면, 찾는 이름이 폴더에 있어야 된다
      if (i > 0) expect(s.ok).toBe(states[i - 1].folder.includes(s.looked));
    }
    expect(states.map((s) => s.folder.length)).toEqual([1, 1, 1, 0]);
  });
});
