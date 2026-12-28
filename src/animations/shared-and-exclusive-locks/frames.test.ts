import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const states = (n: number) => scenarios("ko")[n].frames.map((f) => f.state);
const who = (xs: readonly { who: string }[]) => xs.map((x) => x.who);

describe("CASE-657 함께 쥐는 잠금과 혼자 쥐는 잠금", () => {
  it("함께 쥔 쪽이 모두 끝나야 고친다", () => {
    const s = states(0);
    expect(who(s[2].held)).toEqual(["T1", "T2"]);
    expect(who(s[3].line)).toEqual(["T3"]);
    expect([who(s[4].held), who(s[4].line)]).toEqual([["T2"], ["T3"]]);
    expect(who(s[5].held)).toEqual(["T3"]);
    expect(s.map((x) => x.value)).toEqual([30, 30, 30, 30, 30, 30, 35]);
  });

  it("외래 키 검사가 붙들어도 번호가 아닌 열은 고쳐진다", () => {
    const s = states(1);
    expect(s[2]).toMatchObject({ passed: "T2", value: 15 });
    expect(who(s[3].line)).toEqual(["T3"]);
    expect(s[5].failed).toEqual({ who: "T3", why: "references" });
  });

  it("둘 다 함께 쥔 채 고치려 하면 서로를 기다린다", () => {
    const s = states(2);
    expect(s.map((x) => x.stuck)).toEqual([false, false, false, false, true, false]);
    expect([who(s[4].held), who(s[4].line)]).toEqual([
      ["T1", "T2"],
      ["T1", "T2"],
    ]);
    expect(s[5].failed).toEqual({ who: "T2", why: "deadlock" });
    expect(s[5].held).toEqual([{ who: "T1", mode: "FOR NO KEY UPDATE" }]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([7, 6, 6]);
  });
});
