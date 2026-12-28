import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const last = (i: number) => scenarios("ko")[i].frames.at(-1)!.state;

describe("CASE-637 확정 전 값을 읽기와 덮어쓰기", () => {
  it("확정 전까지 보면 999 를 믿고 500 을 내주지만 A 는 100 이다", () => {
    expect(last(0)).toMatchObject({ a: 100, got: 999, pay: true, drafts: { T1: null } });
  });

  it("확정된 것만 보면 100 을 받아 내주지 않는다", () => {
    expect(last(1)).toMatchObject({ a: 100, got: 100, pay: false });
  });

  it("남이 고친 줄에 쓰려면 기다리고, 되돌린 뒤에 써서 130 이 된다", () => {
    const states = scenarios("ko")[2].frames.map((f) => f.state);
    expect(states[2].drafts).toEqual({ T1: 999, T2: null });
    expect(states[4].drafts).toEqual({ T1: null, T2: 130 });
    expect(states.map((s) => s.a)).toEqual([100, 100, 100, 100, 100, 130]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([5, 5, 6]);
  });
});
