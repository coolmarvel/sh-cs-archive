import { describe, expect, it } from "vitest";
import { cells, spread } from "../bfs-on-a-grid/grid";
import { allPaths, pathCost } from "../weighted-paths/roads";
import { AIMED, FIELD, FLOOD, GOAL, START, THREE, guess, scenarios, trace } from "./frames";

const real = spread(FIELD, [GOAL]).dist;

describe("CASE-609 A*", () => {
  it("빈칸은 마흔둘이고, 어림은 어느 칸에서도 실제보다 크지 않다", () => {
    expect(cells(FIELD)).toHaveLength(42);
    for (const x of cells(FIELD)) expect(guess(x)).toBeLessThanOrEqual(real.get(x)!);
    expect([guess(START), real.get(START)]).toEqual([6, 8]);
  });

  it("두 방법 모두 여덟 걸음을 찾고, 확정한 칸은 33 대 10 이다", () => {
    for (const run of [FLOOD, AIMED]) {
      const last = run[run.length - 1];
      expect(last.steps[GOAL]).toBe(8);
      expect(trace(last)).toHaveLength(9);
    }
    expect(FLOOD.at(-1)!.settled).toHaveLength(33);
    expect(AIMED.at(-1)!.settled).toHaveLength(10);
  });

  it("확정한 칸의 합은 6 과 8 뿐이다", () => {
    const last = AIMED.at(-1)!;
    expect(last.settled.map((x) => last.steps[x] + guess(x))).toEqual([
      6, 6, 6, 8, 8, 8, 8, 8, 8, 8,
    ]);
  });

  it("번지는 단계는 걸음 2, 4, 6 까지를 모두 확정한 때다", () => {
    const counts = scenarios("ko")[0].frames.map((f) => f.state.walk.settled.length);
    const within = (n: number) =>
      [...spread(FIELD, [START]).dist.values()].filter((d) => d <= n).length;
    expect(counts).toEqual([0, within(2), within(4), within(6), 33]);
  });

  it("어림이 지나치면 3 을 답하지만 가장 싼 값은 2 다", () => {
    const all = allPaths(THREE, "S", "E").map((p) => pathCost(THREE, p));
    expect(all.sort()).toEqual([2, 3]);
  });
});
