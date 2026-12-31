import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import { cardsOf, keysOf } from "../insertion-sort/cards";
import { mergeSort } from "../merge-two-runs/merge";
import { SORT, START, input, passesOf, scenarios } from "./frames";

suite("병합 정렬 (CASE-577)", () => {
  it("여덟 장은 1, 2, 4, 8 장짜리 줄을 거쳐 세 층에 정렬된다", () => {
    expect(SORT.levels.map((lines) => lines.map((l) => keysOf(l)))).toEqual([
      START.map((k) => [k]),
      [
        [3, 6],
        [1, 8],
        [2, 7],
        [4, 5],
      ],
      [
        [1, 3, 6, 8],
        [2, 4, 5, 7],
      ],
      [[1, 2, 3, 4, 5, 6, 7, 8]],
    ]);
    expect(SORT.compares).toEqual([4, 6, 7]);
  });

  it("층의 수는 두 배씩 늘려 닿는 횟수다", () => {
    expect([1, 2, 3, 8, 9, 1000, 1_000_000, 10_000_000].map(passesOf)).toEqual([
      0, 1, 2, 3, 4, 10, 20, 24,
    ]);
    for (const n of [2, 5, 8, 13, 100])
      expect(
        mergeSort(cardsOf(Array.from({ length: n }, (_, i) => (i * 7) % n))).compares,
      ).toHaveLength(passesOf(n));
  });

  it("견주는 횟수는 섞인 정도와 상관없이 n lg n 의 절반과 n lg n 사이다", () => {
    let seed = 3;
    const next = () => (seed = (seed * 48271) % 2147483647);
    const n = 1024;
    const rows = [
      Array.from({ length: n }, (_, i) => i),
      Array.from({ length: n }, (_, i) => n - i),
      Array.from({ length: n }, next),
    ].map((keys) => mergeSort(cardsOf(keys)).compares.reduce((a, b) => a + b, 0));
    for (const c of rows) {
      expect(c).toBeGreaterThanOrEqual((n * 10) / 2);
      expect(c).toBeLessThanOrEqual(n * 10);
    }
    expect(rows.slice(0, 2)).toEqual([5120, 5120]);
  });

  it("장면에서 보이는 줄은 모두 정렬되어 있고, 층마다 카드가 겹치지 않는다", () => {
    for (const s of scenarios("ko"))
      for (const { state } of s.frames)
        for (const level of state.levels) {
          const ids = level.flat().map((c) => c.id);
          expect(new Set(ids).size).toBe(ids.length);
          for (const line of level)
            expect(keysOf(line)).toEqual([...keysOf(line)].sort((a, b) => a - b));
        }
  });
});

suite("직접 입력 (CASE-838)", () => {
  it("무엇을 넣어도 한 줄로 합쳐져 정렬되고, 같은 값은 적은 차례 그대로다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [keys] = values as [number[]];
      const { levels } = frames[frames.length - 1].state;
      expect(
        levels[levels.length - 1].map((line) => keysOf(line)),
        label,
      ).toEqual([[...keys].sort((a, b) => a - b)]);
      // 카드의 id 는 적은 차례다(c0, c1, ...)
      const [line] = levels[levels.length - 1];
      for (const [i, card] of line.entries())
        if (i > 0 && line[i - 1].key === card.key)
          expect(line[i - 1].id < card.id, label).toBe(true);
    }
  });
});
