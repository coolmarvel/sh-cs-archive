import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const states = (n: number) => scenarios("ko")[n].frames.map((f) => f.state);
const who = (xs: readonly { who: string }[]) => xs.map((x) => x.who);

describe("CASE-658 표 잠금", () => {
  it("읽기와 고치기는 함께, 열 더하기는 혼자", () => {
    const s = states(0);
    expect(who(s[2].held)).toEqual(["T1", "T2"]);
    expect(who(s[5].line)).toEqual(["T3", "T4", "T5"]);
    expect([who(s[6].held), who(s[6].line)]).toEqual([["T3"], ["T4", "T5"]]);
    expect(who(s[7].held)).toEqual(["T4", "T5"]);
    expect(s[7].column).toBe(true);
  });

  it("한도를 두면 물러나고, 뒤에 섰던 읽기가 풀린다", () => {
    const s = states(1);
    expect(who(s[3].line)).toEqual(["T3", "T4"]);
    expect(s[4]).toMatchObject({ gaveUp: "T3", line: [], column: false });
    expect(who(s[4].held)).toEqual(["T1", "T4"]);
    expect(s[7].column).toBe(true);
  });

  it("색인을 만드는 동안 읽기는 되고 고치기는 멈춘다", () => {
    const s = states(2);
    expect(who(s[2].held)).toEqual(["T1", "T2"]);
    expect(who(s[4].line)).toEqual(["T3", "T4"]);
    expect(who(s[5].held)).toEqual(["T3", "T4"]);
    expect(s[5].indexed).toBe(true);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([8, 8, 6]);
  });
});
