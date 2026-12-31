import { expect, it } from "vitest";
import { COST, ROUTES, WHOLE, orders, sets } from "./frames";

it("차례의 수는 (2(n-1))! / (n-1)! 이고, 적어 둘 묶음은 2의 n제곱에서 하나를 뺀 만큼이다", () => {
  expect([3, 5, 8, 12].map((n) => orders(n).toString())).toEqual([
    "12",
    "1680",
    "17297280",
    "28158588057600",
  ]);
  expect(sets(12)).toBe(4_095);
});

it("답은 같고, 작은 쪽부터 이은 길이 더 싸고 빠르다", () => {
  expect(ROUTES.small.rows.at(-1)).toBe(ROUTES.big.rows.at(-1));
  expect(WHOLE.small).toBeLessThan(WHOLE.big);
  expect(COST.small).toBeLessThan(WHOLE.small);
  expect(COST.big).toBeLessThan(WHOLE.big);
  expect(Math.floor(ROUTES.big.ms / ROUTES.small.ms)).toBe(4);
});
