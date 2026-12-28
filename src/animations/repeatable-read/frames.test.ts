import { describe, expect, it } from "vitest";
import { TASKS } from "../read-committed/frames";
import { added, answerText, run } from "../read-committed/photo";
import { scenarios } from "./frames";

const states = (i: number) => scenarios("ko")[i].frames.map((f) => f.state);

describe("CASE-639 REPEATABLE READ: 처음 찍은 스냅숏을 끝까지", () => {
  it("세 답이 모두 100 이고, 새 트랜잭션은 150 을 본다", () => {
    const last = states(0).at(-1)!;
    expect(states(0)[5].answers.map((a) => a.A)).toEqual([100, 100, 100]);
    expect(last.answers).toEqual([{ A: 150 }]);
    expect(last.shot).toBe(2);
  });

  it("따로 읽은 두 계좌의 합이 100 이다", () => {
    const last = states(1).at(-1)!;
    expect(added(last)).toBe(100);
    expect(last.committed).toEqual({ X: 10, Y: 90 });
    expect(last.shot).toBe(1);
  });

  it("스냅숏은 BEGIN 이 아니라 첫 문장에서 찍는다", () => {
    const last = states(2).at(-1)!;
    expect(last.answers.map((a) => a.A)).toEqual([111, 111]);
    expect(last.committed.A).toBe(122);
  });

  it("새로 들어온 줄도 보이지 않는다", () => {
    const last = run("tasks", "first", TASKS).at(-1)!;
    expect(last.answers.map((a) => answerText("tasks", a, true))).toEqual([
      "2건 7시간",
      "2건 7시간",
    ]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([8, 5, 8]);
  });
});
