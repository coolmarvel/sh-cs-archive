import { describe, expect, it } from "vitest";
import { COINS, PRICE, coinsUsed, fewest, largestFirst, looksAt } from "./coins";
import { NO_ONE } from "./frames";

/** 동전을 하나하나 놓아 보며 가장 적은 수를 찾는다 */
const tryAll = (coins: readonly number[], price: number): number | null => {
  let now = new Set([0]);
  for (let used = 0; used <= price; used++) {
    if (now.has(price)) return used;
    now = new Set([...now].flatMap((p) => coins.map((c) => p + c)).filter((p) => p <= price));
  }
  return null;
};

describe("CASE-613 무엇을 칸으로 삼을까", () => {
  it("큰 것부터 집으면 네 개, 가장 적게는 두 개", () => {
    expect(largestFirst(COINS, PRICE)).toEqual([5, 1, 1, 1]);
    expect(fewest(COINS, PRICE).count).toEqual([0, 1, 2, 3, 1, 1, 2, 3, 2]);
    expect(coinsUsed(fewest(COINS, PRICE), PRICE)).toEqual([4, 4]);
  });

  it("1원짜리가 없으면 만들 수 없는 금액이 있다", () => {
    expect(fewest(NO_ONE, PRICE).count).toEqual([0, null, null, null, 1, 1, null, null, 2]);
    // 4와 5로는 12원부터 모든 금액을 만든다
    const { count } = fewest(NO_ONE, 60);
    expect(count.flatMap((n, price) => (n === null ? [price] : []))).toEqual([1, 2, 3, 6, 7, 11]);
  });

  it("표는 하나하나 놓아 본 답과 같다", () => {
    for (const coins of [COINS, NO_ONE, [1, 3, 4], [2, 5], [1, 5, 10, 50], [3, 7, 8]]) {
      const { count } = fewest(coins, 40);
      for (let price = 0; price <= 40; price++) expect(count[price]).toBe(tryAll(coins, price));
    }
  });

  it("우리 동전은 큰 것부터 집어도 가장 적다", () => {
    const won = [10, 50, 100, 500];
    const { count } = fewest(won, 2000);
    for (let price = 0; price <= 2000; price += 10)
      expect(largestFirst(won, price)).toHaveLength(count[price]!);
  });

  it("8원을 셈할 때 보는 칸", () => {
    expect(looksAt(COINS, 8).map((x) => x.from)).toEqual([7, 4, 3]);
    expect(looksAt(NO_ONE, 6).map((x) => x.from)).toEqual([2, 1]);
  });
});
