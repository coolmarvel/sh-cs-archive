import { describe, expect, it } from "vitest";
import { BOOK, HELD, SKEW, book, scenarios } from "./frames";
import { run, type Move } from "./oncall";

describe("CASE-642 쓰기 스큐", () => {
  it("스냅숏만으로는 둘 다 빠져 당직이 0명이다", () => {
    const states = run("none", SKEW);
    expect(states[4].sides.T1.phase).toBe("draft");
    expect(states[4].sides.T2.phase).toBe("draft");
    expect(states.map((s) => s.onCall)).toEqual([2, 2, 2, 2, 2, 1, 0]);
  });

  it("하나씩 하면 늦은 쪽은 1명을 세고 남는다", () => {
    const serial: Move[] = [
      { who: "T1", do: "count" },
      { who: "T1", do: "write" },
      { who: "T1", do: "commit" },
      { who: "T2", do: "count" },
      { who: "T2", do: "stay" },
    ];
    expect(run("none", serial).at(-1)).toMatchObject({ onCall: 1, over: true });
  });

  it("읽은 줄을 붙들면 늦은 쪽은 기다렸다가 1명을 센다", () => {
    const states = run("hold", HELD);
    expect(states[1].held).toHaveLength(2);
    expect(states[2].sides.T2).toMatchObject({ phase: "wait", count: null });
    expect(states[5].sides.T2.count).toBe(1);
    expect(states.at(-1)).toMatchObject({ onCall: 1, over: true });
  });

  it("넣기는 둘째가 기다렸다가 UNIQUE 에 막힌다", () => {
    const states = book(BOOK);
    expect(states[2].sides.T2.count).toBe(0);
    expect(states[4].sides.T2.phase).toBe("wait");
    expect(states.at(-1)!.booked).toBe("T1");
    expect(states.at(-1)!.sides.T2.phase).toBe("failed");
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([7, 7, 7]);
  });
});
