import { describe, expect, it } from "vitest";
import { costs, pathTo } from "../weighted-paths/roads";
import { FLAT_STEPS, STEPS, scenarios } from "./frames";

describe("CASE-605 가장 가까운 곳부터 확정하기", () => {
  it("확정한 차례는 A C B D E 이고 값은 줄지 않는다", () => {
    expect(STEPS.map((s) => s.now).join("")).toBe("ACBDE");
    const end = STEPS[STEPS.length - 1].notes;
    const inOrder = STEPS.map((s) => end[s.now].cost);
    expect(inOrder).toEqual([0, 1, 3, 8, 11]);
    expect(pathTo(end, "E").join("")).toBe("ACBDE");
  });

  it("확정할 때의 값이 끝까지 그대로다", () => {
    const end = costs(STEPS[STEPS.length - 1].notes);
    for (const s of STEPS) expect(s.notes[s.now].cost).toBe(end[s.now]);
  });

  it("새로 적는 때는 언제나 지금과 같거나 뒤다", () => {
    for (const s of STEPS)
      for (const x of s.fixed) expect(x.cost).toBeGreaterThanOrEqual(s.notes[s.now].cost);
  });

  it("고친 것은 B 4 에서 3, D 9 에서 8 둘뿐이다", () => {
    const moved = STEPS.flatMap((s) => s.fixed.filter((x) => x.old !== null));
    expect(moved).toEqual([
      { who: "B", old: 4, cost: 3 },
      { who: "D", old: 9, cost: 8 },
    ]);
  });

  it("무게가 모두 1 이면 건넌 수와 같다", () => {
    expect(costs(FLAT_STEPS[4].notes)).toEqual({ A: 0, B: 1, C: 1, D: 2, E: 3 });
    expect(scenarios("ko")[2].frames.map((f) => f.state.settled.join(""))).toEqual([
      "",
      "A",
      "ABC",
      "ABCDE",
    ]);
    // 한 단계에 둘을 확정해도 이번에 확정한 곳으로 보인다
    expect(scenarios("ko")[2].frames.map((f) => f.state.now.join(""))).toEqual([
      "",
      "A",
      "BC",
      "DE",
    ]);
  });
});
