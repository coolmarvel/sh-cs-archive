import { expect, it } from "vitest";
import { LOOKUP, RUNS, SHOPS, TOTAL, averageGuess, reused } from "./frames";

it("값을 모르면 온 줄을 가짓수로 나눈 28줄로 어림한다", () => {
  expect(averageGuess).toBe(28);
  expect(SHOPS.at(-1)!.guess).toBe(28);
});

it("처음 다섯 번은 새로 짜고 여섯 번째부터 돌려 쓴다. 이 문장에서는 세 배 느려진다", () => {
  expect(RUNS.map((_, i) => reused(i + 1))).toEqual([
    false,
    false,
    false,
    false,
    false,
    true,
    true,
    true,
  ]);
  expect(Math.round(TOTAL.generic.run / TOTAL.custom.run)).toBe(3);
  expect(LOOKUP.generic.plan + LOOKUP.generic.run).toBeLessThan(LOOKUP.custom.run);
});
