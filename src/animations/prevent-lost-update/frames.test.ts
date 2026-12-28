import { describe, expect, it } from "vitest";
import { MOVES, run } from "./fix";
import { scenarios } from "./frames";

describe("CASE-641 갱신 손실을 막는 세 방법", () => {
  it("세 방법 모두 두 입금이 들어가 180 이다", () => {
    for (const way of ["one", "hold", "version"] as const)
      expect(run(way, MOVES[way]).at(-1)!.result).toBe(180);
  });

  it("한 문장은 기다렸다가 새로 확정된 값에 더한다", () => {
    const states = run("one", MOVES.one);
    expect(states[2].sides.T2).toMatchObject({ phase: "wait", plan: null });
    expect(states[4].sides.T2.plan).toBe(180);
  });

  it("붙들며 읽으면 늦은 쪽은 읽기부터 기다린다", () => {
    const states = run("hold", MOVES.hold);
    expect(states[1].holder).toBe("T1");
    expect(states[2].sides.T2).toMatchObject({ phase: "wait", read: null });
    expect(states[5].sides.T2.read!.a).toBe(150);
  });

  it("버전이 어긋나면 고치지 못하고, 다시 읽어 고친다", () => {
    const states = run("version", MOVES.version);
    expect(states[4]).toMatchObject({ a: 150, version: 2 });
    expect(states[5]).toMatchObject({ a: 150, version: 2, holder: null });
    expect(states[5].sides.T2.phase).toBe("missed");
    expect(states.at(-1)).toMatchObject({ a: 180, version: 3 });
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([6, 8, 9]);
  });
});
