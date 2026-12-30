import { describe as group, expect, it } from "vitest";
import { judge, scenarios, type Rule } from "./frames";

const wide: Rule = { what: "a", matches: "ALL", answer: "ask" };
const narrow: Rule = { what: "b", matches: "/bin/x", answer: "free" };

group("sudoers-last-match", () => {
  it("마지막에 맞은 줄이 답이다", () => {
    expect(judge([narrow, wide], "/bin/x").answer).toBe("ask");
    expect(judge([wide, narrow], "/bin/x").answer).toBe("free");
    expect(judge([wide, narrow], "/bin/y")).toEqual({
      read: [true, false],
      winner: 0,
      answer: "ask",
    });
  });
  it("맞은 줄이 없으면 거절이다", () => {
    expect(judge([narrow], "/bin/y").answer).toBe("refuse");
    expect(judge([narrow], "/bin/x", 0).answer).toBe("refuse");
  });
  it("두 sudo 로 돌려 본 결과와 같다", () => {
    const ends = scenarios("ko").map(({ frames }) =>
      frames.filter(({ state }) => state.end).map(({ state }) => state.answer),
    );
    expect(ends).toEqual([["ask"], ["free", "ask"], ["refuse", "free", "free", "refuse", "free"]]);
  });
});
