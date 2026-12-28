import { describe as suite, expect, it } from "vitest";
import { cardsOf } from "../insertion-sort/cards";
import { layersOf } from "../quick-sort/frames";
import { lastOne, middleOfThree, quickSort } from "../quick-sort/sort";
import { SORTED, mostNotes, scenarios, splitOf } from "./frames";

suite("기준 고르기 (CASE-582)", () => {
  it("정렬된 줄에서 끝을 기준으로 삼으면 모든 짝을 견준다", () => {
    for (const n of [2, 5, 20, 60]) {
      const line = cardsOf(Array.from({ length: n }, (_, i) => i));
      const { steps, compares } = quickSort(line, lastOne);
      expect(compares).toBe((n * (n - 1)) / 2);
      expect(Math.max(...steps.map((s) => s.depth))).toBe(n - 2);
    }
    expect(layersOf(cardsOf(SORTED), lastOne).map((r) => r.compares)).toEqual([null, 4, 3, 2, 1]);
  });

  it("셋의 가운데로 고르면 같은 줄이 두 층에 끝난다", () => {
    const rows = layersOf(cardsOf(SORTED), middleOfThree);
    expect(rows.map((r) => r.compares)).toEqual([null, 4, 2]);
    expect(rows[0].groups.indexOf("pivot")).toBe(2);
  });

  it("장면의 갈림과 적어 둔 무리가 셈과 같다", () => {
    expect([splitOf(16), splitOf(12), splitOf(9)]).toEqual([
      [3, 12],
      [2, 9],
      [2, 6],
    ]);
    const notes = scenarios("ko")[2].frames.map(({ state }) =>
      state.view === "notes" ? state.notes : [],
    );
    expect(notes).toEqual([[], [3], [3, 2], [3, 2, 2], [12], [9]]);
    expect([mostNotes(16, "large"), mostNotes(16, "small")]).toEqual([3, 1]);
  });

  it("작은 쪽부터 하면 어떻게 갈리든 적어 둔 것이 lg n 을 넘지 않는다", () => {
    let seed = 7;
    const next = () => (seed = (seed * 48271) % 2147483647);
    for (const n of [2, 3, 16, 100, 1000]) {
      for (let round = 0; round < 40; round++) {
        const split = (m: number): [number, number] => {
          const cut = next() % m;
          return [Math.min(cut, m - 1 - cut), Math.max(cut, m - 1 - cut)];
        };
        expect(mostNotes(n, "small", split)).toBeLessThanOrEqual(Math.floor(Math.log2(n)));
      }
      const half = (m: number): [number, number] => [
        Math.floor((m - 1) / 2),
        Math.ceil((m - 1) / 2),
      ];
      expect(mostNotes(n, "small", half)).toBeLessThanOrEqual(Math.floor(Math.log2(n)));
    }
    const three = (m: number): [number, number] => (m > 5 ? [2, m - 3] : [0, m - 1]);
    expect(mostNotes(300, "large", three)).toBeGreaterThan(90);
  });
});
