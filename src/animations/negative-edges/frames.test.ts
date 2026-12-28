import { describe, expect, it } from "vitest";
import { allPaths, costs, pathCost } from "../weighted-paths/roads";
import { ADD, RAISED, ROUND, SHORT, SLOPE, STEPS, TRUTH, scenarios } from "./frames";

const cheapest = (to: string) =>
  Math.min(...allPaths(SLOPE, "A", to).map((p) => pathCost(SLOPE, p)));

describe("CASE-607 음수가 섞이면", () => {
  it("확정한 차례는 A B D C 이고 B 와 D 가 틀린다", () => {
    expect(STEPS.map((s) => s.now).join("")).toBe("ABDC");
    expect(costs(STEPS[3].notes)).toEqual({ A: 0, B: 2, C: 4, D: 3 });
    expect(["B", "C", "D"].map(cheapest)).toEqual([1, 4, 2]);
    expect(pathCost(SLOPE, TRUTH)).toBe(2);
  });

  it("C 에서 B 로 온 값은 1 로, 확정한 2 와 지금의 4 보다 작다", () => {
    const s = scenarios("ko")[0].frames[4].state;
    expect(s.late).toBe(1);
    expect(s.late!).toBeLessThan(s.notes.B.cost);
    expect(s.late!).toBeLessThan(s.notes[s.now!].cost);
  });

  it("모두에 3 을 더하면 음수는 없어지지만 순서가 뒤집힌다", () => {
    expect(Math.min(...SLOPE.roads.map((r) => r[2]))).toBe(-ADD);
    expect(RAISED.roads.map((r) => r[2])).toEqual([5, 7, 0, 4]);
    expect([pathCost(SLOPE, SHORT), pathCost(SLOPE, ROUND)]).toEqual([2, 1]);
    expect([pathCost(RAISED, SHORT), pathCost(RAISED, ROUND)]).toEqual([5, 7]);
  });
});
