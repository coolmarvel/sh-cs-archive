import { describe, expect, it } from "vitest";
import { ITEMS, LIMIT, bagTable, tryAllBags, type Item } from "../knapsack-01/bag";
import { BACK, FRONT, scenarios } from "./frames";
import { lineAfter, sweep } from "./sweep";

/** 짐마다 몇 개든 담을 수 있을 때의 답을 되풀이해 찾는다 */
const anyNumber = (items: readonly Item[], room: number): number =>
  Math.max(
    0,
    ...items
      .filter((x) => x.weight <= room)
      .map((x) => x.value + anyNumber(items, room - x.weight)),
  );

describe("CASE-616 한 줄로 줄이기", () => {
  it("뒤에서부터 고치면 표의 줄과 같다", () => {
    const rows = bagTable(ITEMS, LIMIT);
    ITEMS.forEach((_, i) => expect(lineAfter(BACK, i)).toEqual(rows[i + 1]));
    expect(BACK.every((x) => !x.readIsNew)).toBe(true);
  });

  it("앞에서부터 고치면 A 가 세 번 들어가 24 가 된다", () => {
    expect(FRONT.slice(0, 3).map((x) => [x.room, x.read, x.line[x.room], x.readIsNew])).toEqual([
      [2, 0, 8, false],
      [3, 1, 8, false],
      [4, 2, 16, true],
    ]);
    expect(lineAfter(FRONT, 0)).toEqual([0, 0, 8, 8, 16, 16, 24]);
    expect(lineAfter(FRONT, 2)).toEqual([0, 0, 8, 8, 16, 16, 24]);
    expect(anyNumber(ITEMS, LIMIT)).toBe(24);
    const { state } = scenarios("ko")[2].frames[3];
    expect(state.view === "line" && state.wrong).toEqual([4, 5, 6]);
  });

  it("마구 만든 짐에서도 뒤에서부터는 하나씩, 앞에서부터는 얼마든지의 답이다", () => {
    let seed = 11;
    const next = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    for (let round = 0; round < 200; round++) {
      const items: Item[] = Array.from({ length: 1 + next(6) }, (_, i) => ({
        name: String(i),
        weight: 1 + next(6),
        value: 1 + next(20),
      }));
      const limit = 6 + next(8);
      expect(lineAfter(sweep(items, limit, true), items.length - 1)[limit]).toBe(
        tryAllBags(items, limit),
      );
      expect(lineAfter(sweep(items, limit, false), items.length - 1)[limit]).toBe(
        anyNumber(items, limit),
      );
    }
  });
});
