import { describe, expect, it } from "vitest";
import { COINS, PRICE, coinsUsed, fewest } from "../coin-change/coins";
import { ITEMS, LIMIT, bagTable, trace } from "../knapsack-01/bag";
import { TIE, everyAnswer, lastCoins, path, scenarios } from "./frames";

describe("CASE-615 표에서 고른 것 되짚기", () => {
  it("배낭 표를 거꾸로 읽으면 A 와 C 다", () => {
    const rows = bagTable(ITEMS, LIMIT);
    const { steps, taken } = trace(ITEMS, LIMIT);
    expect(steps).toEqual([
      { row: 3, room: 6, took: true },
      { row: 2, room: 2, took: false },
      { row: 1, room: 2, took: true },
    ]);
    expect(steps.map((s) => [rows[s.row][s.room], rows[s.row - 1][s.room]])).toEqual([
      [17, 15],
      [8, 8],
      [8, 0],
    ]);
    expect(taken).toEqual(["A", "C"]);
  });

  it("마지막 동전을 따라가면 쓴 동전이 나온다", () => {
    const table = fewest(COINS, PRICE);
    expect(table.last).toEqual([null, 1, 1, 1, 4, 5, 1, 1, 4]);
    expect(coinsUsed(table, 8)).toEqual([4, 4]);
    expect(coinsUsed(table, 7)).toEqual([1, 1, 5]);
    expect(path(COINS, 7)).toEqual([7, 6, 5, 0]);
    for (let price = 1; price <= PRICE; price++) {
      const used = coinsUsed(table, price);
      expect(used).toHaveLength(table.count[price]!);
      expect(used.reduce((a, c) => a + c, 0)).toBe(price);
    }
  });

  it("1, 3, 5원으로 6원은 똑같이 좋은 답이 둘이다", () => {
    expect(fewest(TIE.coins, TIE.price)).toEqual({
      count: [0, 1, 2, 1, 2, 1, 2],
      last: [null, 1, 1, 3, 1, 5, 1],
    });
    expect(lastCoins(TIE.coins, TIE.price)[6]).toEqual([1, 3, 5]);
    expect(everyAnswer(TIE.coins, TIE.price)).toEqual([
      [5, 1],
      [3, 3],
    ]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([4, 4, 4]);
  });
});
