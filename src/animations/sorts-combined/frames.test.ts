import { describe as suite, expect, it } from "vitest";
import { cardsOf, insertionSort, keysOf } from "../insertion-sort/cards";
import { mergeSort } from "../merge-two-runs/merge";
import { keepsOrder } from "../stable-sort/frames";
import { NINE, WHOLE, depthLimit, findRuns, runSort, scenarios, sorterFor } from "./frames";

suite("섞어 쓰는 정렬 (CASE-585)", () => {
  it("아홉 장에서 줄 셋을 찾고 합치기 두 번으로 끝낸다", () => {
    const cards = cardsOf(NINE);
    const { runs, lines, finding, merges, line } = runSort(cards);
    expect(runs.map((r) => [r.from, r.to, r.falling])).toEqual([
      [0, 3, false],
      [3, 6, true],
      [6, 9, false],
    ]);
    expect(lines.map(keysOf)).toEqual([
      [3, 5, 8],
      [1, 4, 7],
      [2, 6, 9],
    ]);
    expect([finding, merges.map((m) => m.compares)]).toEqual([8, [5, 8]]);
    expect(keysOf(line)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  });

  it("이미 정렬된 줄은 n - 1 번, 거꾸로 된 줄도 n - 1 번 견주고 끝난다", () => {
    for (const keys of [
      [1, 2, 3, 4, 5, 6, 7, 8],
      [8, 7, 6, 5, 4, 3, 2, 1],
    ]) {
      const { finding, merges, line } = runSort(cardsOf(keys));
      expect([finding, merges.length]).toEqual([7, 0]);
      expect(keysOf(line)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    }
  });

  it("같은 값이 있는 내려가는 줄은 뒤집지 않아 차례를 지킨다", () => {
    expect(findRuns(cardsOf([3, 2, 2, 1])).map((r) => [r.from, r.to, r.falling])).toEqual([
      [0, 2, true],
      [2, 4, true],
    ]);
    let seed = 23;
    const next = () => (seed = (seed * 48271) % 2147483647);
    for (let round = 0; round < 300; round++) {
      const cards = cardsOf(Array.from({ length: next() % 16 }, () => next() % 6));
      const { line } = runSort(cards);
      expect(line.map((c) => c.id)).toEqual(insertionSort(cards).line.map((c) => c.id));
      expect(keepsOrder(cards, line)).toBe(true);
    }
  });

  it("무리의 크기와 깊이로 정렬을 고른다", () => {
    expect(depthLimit(WHOLE)).toBe(18);
    expect([
      sorterFor(1000, 0, WHOLE),
      sorterFor(12, 7, WHOLE),
      sorterFor(700, 18, WHOLE),
      sorterFor(16, 17, WHOLE),
      sorterFor(15, 18, WHOLE),
    ]).toEqual(["quick", "insertion", "heap", "quick", "insertion"]);
  });

  it("장면의 견줌 수는 8, 13, 21 로 는다", () => {
    const counts = scenarios("ko")[0].frames.map(({ state }) =>
      state.view === "runs" ? state.count : -1,
    );
    expect(counts).toEqual([0, 3, 6, 6, 8, 13, 21]);
    expect(mergeSort(cardsOf(NINE)).compares.reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
  });
});
