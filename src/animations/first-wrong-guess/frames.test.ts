import { expect, it } from "vitest";
import { TIMES, WRONG, firstWrong, own } from "./frames";

it("모르는 셈 둘을 곱하면 25줄이고, 가장 아래에서 어긋난 마디는 구매 스캔이다", () => {
  expect(WRONG).toBe(25);
  expect(firstWrong).toBe("buys");
});

it("마디의 제 몫을 모두 더하면 맨 위에 적힌 시간이다", () => {
  const parts = TIMES.map((_, i) => own(i));
  expect(parts).toEqual([13.2, 196.6, 260.4, 42.6, 18.9]);
  expect(parts.reduce((a, b) => a + b, 0)).toBeCloseTo(TIMES[0].ms, 5);
});
