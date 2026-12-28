import { describe as suite, expect, it } from "vitest";
import { keysOf, type Card } from "../insertion-sort/cards";
import { keepsOrder } from "../stable-sort/frames";
import {
  RANGES,
  SMALL_RANGE,
  TWO_DIGITS,
  cellsOf,
  countingSort,
  countsOf,
  ones,
  scenarios,
  startsOf,
  tens,
} from "./frames";

suite("세어서 정렬하기 (CASE-584)", () => {
  it("장수와 시작 자리를 구해 한 장씩 놓는다", () => {
    const counts = countsOf(SMALL_RANGE, 4);
    expect([counts, startsOf(counts)]).toEqual([
      [2, 1, 2, 1],
      [0, 2, 3, 5],
    ]);
    const { line, steps } = countingSort(SMALL_RANGE, 4);
    expect(line.map((c) => c.label)).toEqual(["0A", "0B", "1", "2A", "2B", "3"]);
    expect(steps[0].out.indexOf(SMALL_RANGE[0])).toBe(3);
    expect(steps[0].next).toEqual([0, 2, 4, 5]);
  });

  it("앞에서부터 놓으면 값이 같은 것끼리의 차례를 지킨다", () => {
    let seed = 5;
    const next = () => (seed = (seed * 48271) % 2147483647);
    for (let round = 0; round < 200; round++) {
      const cards: Card[] = Array.from({ length: 1 + (next() % 20) }, (_, i) => ({
        id: `r${i}`,
        key: next() % 6,
      }));
      const { line } = countingSort(cards, 6);
      expect(keysOf(line)).toEqual(keysOf(cards).sort((a, b) => a - b));
      expect(keepsOrder(cards, line)).toBe(true);
    }
  });

  it("일의 자리 다음에 십의 자리로 하면 다 정렬되고, 거꾸로 하면 안 된다", () => {
    const byOnes = countingSort(TWO_DIGITS, 10, ones).line;
    expect(keysOf(byOnes)).toEqual([42, 12, 45, 15, 17, 47]);
    expect(keysOf(countingSort(byOnes, 10, tens).line)).toEqual([12, 15, 17, 42, 45, 47]);
    const wrong = countingSort(countingSort(TWO_DIGITS, 10, tens).line, 10, ones).line;
    expect(keysOf(wrong)).toEqual([12, 42, 15, 45, 17, 47]);
  });

  it("값의 폭마다 세는 칸의 수", () => {
    expect(RANGES.map(cellsOf)).toEqual([4, 100, 1_000_000, 10]);
    expect(String(RANGES[3].most)).toHaveLength(RANGES[3].digits!);
  });

  it("놓는 동안 카드는 늘 여섯 장이다", () => {
    for (const { state } of scenarios("en")[0].frames)
      if (state.view === "count")
        expect([...state.line, ...state.out].filter(Boolean)).toHaveLength(6);
  });
});
