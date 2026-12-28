import { describe, expect, it } from "vitest";
import { TOWN, allPaths, costs, pathCost } from "../weighted-paths/roads";
import { BAD, GOOD, finished, lookSum, run, scenarios } from "./frames";

const best = Object.fromEntries(
  TOWN.dots.map((id) => [id, Math.min(...allPaths(TOWN, "A", id).map((p) => pathCost(TOWN, p)))]),
);

describe("CASE-604 완화", () => {
  it("좋은 차례는 여섯 번, 나쁜 차례는 일곱 번 만에 같은 답에 닿는다", () => {
    const good = run(GOOD);
    const bad = run(BAD);
    expect(costs(good[6])).toEqual(best);
    expect(costs(bad[7])).toEqual(best);
    expect(good.slice(0, -1).some(finished)).toBe(false);
    expect(bad.slice(0, -1).some(finished)).toBe(false);
    expect(finished(good[6]) && finished(bad[7])).toBe(true);
  });

  it("B 는 4 에서 3 으로, D 는 9 에서 8 로 고친다", () => {
    const fixed = scenarios("ko")[0].frames.map((f) => f.state.fixed);
    expect(fixed).toEqual([
      {},
      { B: null },
      { C: null },
      { B: 4 },
      { D: null },
      { D: 9 },
      { E: null },
    ]);
  });

  it("나쁜 차례에서는 B 를 고친 뒤 D 와 E 가 낡은 값으로 남는다", () => {
    const s = scenarios("ko")[1].frames;
    expect(costs(s[1].state.notes)).toEqual({ A: 0, B: 4, D: 9, E: 12 });
    expect(costs(s[2].state.notes)).toEqual({ A: 0, B: 3, C: 1, D: 9, E: 12 });
    expect(s.map((x) => x.state.looks)).toEqual([0, 3, 5, 6, 7]);
  });

  it("확인하는 길의 셈은 적힌 값보다 크다", () => {
    for (const f of scenarios("ko")[2].frames) {
      const sum = lookSum(f.state);
      if (sum) expect(sum.total).toBeGreaterThan(f.state.notes[sum.to].cost);
    }
  });
});
