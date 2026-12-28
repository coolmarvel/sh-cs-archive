import { describe as group, expect, it } from "vitest";
import { PLAN, SIZES, STALE, TIMES, WAYS, cheapest, describe, scenarios } from "./frames";

group("조인 방법 고르기 (DB-010)", () => {
  it("줄 수가 늘면 가장 빠른 방법이 중첩 루프에서 해시 조인으로 바뀐다", () => {
    expect(SIZES.map((n) => cheapest(TIMES[n]))).toEqual(["loop", "merge", "hash"]);
  });

  it("1만 건에서는 셋이 비슷하고, 100만 건에서는 네 배까지 벌어진다", () => {
    const spreadOf = (n: (typeof SIZES)[number]) =>
      Math.max(...WAYS.map((w) => TIMES[n][w])) / Math.min(...WAYS.map((w) => TIMES[n][w]));
    expect(spreadOf(10_000)).toBeLessThan(1.5);
    expect(Math.round(spreadOf(1_000_000))).toBe(4);
  });

  it("비용이 가장 적은 방법이 실제로도 가장 빨랐다", () => {
    expect(cheapest(PLAN.cost)).toBe("hash");
    expect(cheapest(PLAN.ms)).toBe("hash");
  });

  it("어림한 줄 수는 실제에 가깝다", () => {
    expect(Math.abs(PLAN.guess - PLAN.real) / PLAN.real).toBeLessThan(0.02);
  });

  it("낡은 통계의 어림은 만 배 틀렸고, 시간은 천 배 넘게 벌어졌다", () => {
    expect(STALE.real / STALE.old.guess).toBe(10_000);
    expect(STALE.old.ms / STALE.fresh.ms).toBeGreaterThan(1000);
    expect(STALE.fresh.guess).toBe(STALE.real);
  });

  it("단계의 차례", () => {
    const all = scenarios("ko").map((s) => s.frames.map((f) => describe(f.state)));
    expect(all[0]).toEqual([
      "race -",
      "race 10 | fastest loop",
      "race 10000 | fastest merge",
      "race 1000000 | fastest hash",
    ]);
    expect(all[1].slice(-2)).toEqual(["plan 3 | hash", "plan 4 | hash"]);
    expect(all[2]).toEqual(["stale 0", "stale 1", "stale 2", "stale 3"]);
  });
});
