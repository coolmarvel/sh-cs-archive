import { expect, it } from "vitest";
import { PRICED, cheapest, lookupCost, scanCost } from "./frames";

it("더한 값이 PostgreSQL 19.0 의 계획에 적힌 비용과 같다", () => {
  expect(scanCost(2)).toBe(21364);
  expect(scanCost(3)).toBe(23864);
  expect(lookupCost(1)).toBe(0.425);
  expect(lookupCost(4)).toBe(8.4425);
});

it("고를 줄이 늘면 가장 싼 길이 통째로 읽기로 바뀐다", () => {
  expect(PRICED.map(cheapest)).toEqual(["gather", "gather", "scan"]);
});
