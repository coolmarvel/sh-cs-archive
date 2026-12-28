import { describe, expect, it } from "vitest";
import { ITEMS, LIMIT, bagTable, byRatio, trace, tryAllBags, type Item } from "./bag";
import { SIZES, cellsOf, scenarios, valueOf, weightOf } from "./frames";

describe("CASE-614 넣거나 빼거나", () => {
  const rows = bagTable(ITEMS, LIMIT);

  it("표의 값", () => {
    expect(rows).toEqual([
      [0, 0, 0, 0, 0, 0, 0],
      [0, 0, 8, 8, 8, 8, 8],
      [0, 0, 8, 8, 8, 15, 15],
      [0, 0, 8, 8, 9, 15, 17],
    ]);
    expect(trace(ITEMS, LIMIT).taken).toEqual(["A", "C"]);
  });

  it("1kg 의 값이 큰 것부터 담으면 15 에 그친다", () => {
    const names = byRatio(ITEMS, LIMIT).map((x) => x.name);
    expect(names).toEqual(["A", "B"]);
    expect([valueOf(names), weightOf(names)]).toEqual([15, 5]);
    expect([valueOf(["A", "C"]), weightOf(["A", "C"])]).toEqual([17, 6]);
  });

  it("표는 담는 방법을 모두 늘어놓은 답과 같다", () => {
    let seed = 7;
    const next = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    for (let round = 0; round < 400; round++) {
      const items: Item[] = Array.from({ length: 1 + next(8) }, (_, i) => ({
        name: String(i),
        weight: 1 + next(9),
        value: 1 + next(30),
      }));
      const limit = 1 + next(25);
      const table = bagTable(items, limit);
      const best = tryAllBags(items, limit);
      expect(table[items.length][limit]).toBe(best);
      const { taken } = trace(items, limit);
      const packed = items.filter((x) => taken.includes(x.name));
      expect(packed.reduce((a, x) => a + x.value, 0)).toBe(best);
    }
  });

  it("장면이 견주는 두 칸이 적은 값과 맞는다", () => {
    for (const { state } of scenarios("ko")[1].frames) {
      if (state.view !== "table" || !state.skip.length) continue;
      state.wrote.forEach(([r, c], i) => {
        const item = ITEMS[r - 1];
        expect(state.skip[i]).toEqual([r - 1, c]);
        expect(state.take[i]).toEqual([r - 1, c - item.weight]);
        expect(rows[r][c]).toBe(
          Math.max(rows[r - 1][c], rows[r - 1][c - item.weight] + item.value),
        );
      });
    }
  });

  it("표의 크기", () => {
    expect(SIZES.map(cellsOf)).toEqual([21, 183, 18003, 28]);
    expect(18003 / 21).toBeGreaterThan(850);
  });
});
