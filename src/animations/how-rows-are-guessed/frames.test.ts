import { expect, it } from "vitest";
import { LONG, SHORT, BINS, ROWS, binsBelow, homeGuess, otherGuess } from "./frames";

it("목록과 나머지의 몫으로 셈한 줄 수가 계획에 적힌 것과 같다", () => {
  expect(homeGuess).toBe(303_467);
  expect(otherGuess).toBe(548);
});

it("칸으로 셈한 범위의 줄 수가 계획에 적힌 것과 거의 같다 (경계는 소수 첫째 자리까지 적었다)", () => {
  expect(binsBelow(SHORT.secs).toFixed(2)).toBe("4.51");
  expect(Math.abs((binsBelow(SHORT.secs) / BINS) * ROWS - SHORT.guess)).toBeLessThan(100);
  expect(Math.abs((1 - binsBelow(LONG.secs) / BINS) * ROWS - LONG.guess)).toBeLessThan(100);
});
