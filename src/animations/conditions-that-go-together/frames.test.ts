import { expect, it } from "vitest";
import { CASES, CITY, DISTRICT, SEEN, cityOf, product } from "./frames";

it("몫을 곱하면 5줄이고, 구가 도시를 정한다", () => {
  expect(Math.round(product)).toBe(5);
  expect(cityOf(DISTRICT.id)).toBe(CITY.id);
  expect(SEEN.map((s) => s.city)).toEqual([7, 7, 7, 8]);
});

it("범위의 어림은 실제의 14분의 1이다", () => {
  const range = CASES.find((c) => c.id === "range")!;
  expect(Math.round(range.real / range.guess)).toBe(14);
});
