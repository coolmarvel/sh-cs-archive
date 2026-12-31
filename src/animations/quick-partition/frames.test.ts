import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import { cardsOf, keysOf } from "../insertion-sort/cards";
import { MANY_TIES, ONE_SIDE, TWO_ENDS, input, scenarios } from "./frames";
import { partitionLast, partitionThree, partitionTwoEnds } from "./partition";

suite("기준으로 가르기 (CASE-580)", () => {
  it("한쪽에서 훑으면 맞바꾼 차례대로 이렇게 바뀐다", () => {
    const a = partitionLast(cardsOf(ONE_SIDE));
    expect(a.steps.map((s) => keysOf(s.line))).toEqual([
      [7, 2, 9, 4, 1, 5],
      [2, 7, 9, 4, 1, 5],
      [2, 7, 9, 4, 1, 5],
      [2, 4, 9, 7, 1, 5],
      [2, 4, 1, 7, 9, 5],
    ]);
    expect([keysOf(a.line), a.at, a.compares]).toEqual([[2, 4, 1, 5, 9, 7], 3, 5]);
  });

  it("양 끝에서 좁혀 오면 두 번 맞바꾸고 기준을 넣는다", () => {
    const b = partitionTwoEnds(cardsOf(TWO_ENDS));
    expect(b.steps.map((s) => [s.left, s.right])).toEqual([
      [1, 5],
      [3, 4],
    ]);
    expect([keysOf(b.line), b.at, b.stop]).toEqual([[4, 1, 2, 5, 9, 7], 3, { left: 4, right: 3 }]);
  });

  it("세 무리로 가르면 같은 값이 가운데에 모인다", () => {
    const c = partitionThree(cardsOf(MANY_TIES));
    expect([keysOf(c.line), c.lt, c.gt]).toEqual([[2, 5, 5, 5, 5, 9, 8], 1, 5]);
  });

  it("어떤 줄이든 왼쪽은 기준보다 크지 않고 오른쪽은 작지 않다", () => {
    let seed = 13;
    const next = () => (seed = (seed * 48271) % 2147483647);
    for (let round = 0; round < 400; round++) {
      const cards = cardsOf(Array.from({ length: 1 + (next() % 10) }, () => next() % 7));
      const sorted = keysOf(cards).sort((a, b) => a - b);
      for (const { line, at, pivot } of [partitionLast(cards), partitionTwoEnds(cards)]) {
        expect(line[at]).toBe(pivot);
        expect(line.slice(0, at).every((c) => c.key <= pivot.key)).toBe(true);
        expect(line.slice(at + 1).every((c) => c.key >= pivot.key)).toBe(true);
        expect(keysOf(line).sort((a, b) => a - b)).toEqual(sorted);
      }
      const t = partitionThree(cards);
      const p = cards[0].key;
      expect(
        t.line.every((c, i) => (i < t.lt ? c.key < p : i < t.gt ? c.key === p : c.key > p)),
      ).toBe(true);
    }
  });

  it("장면의 무리 표시가 값과 맞는다", () => {
    for (const [k, s] of scenarios("ko").entries())
      for (const { state } of s.frames)
        state.line.forEach((c, i) => {
          if (state.groups[i] === "small") expect(c.key).toBeLessThan(5);
          if (state.groups[i] === "large") expect(c.key).toBeGreaterThan(5);
          if (state.groups[i] === "same" || state.groups[i] === "home") expect(c.key).toBe(5);
          if (k < 2 && state.groups[i] === "pivot") expect(c.key).toBe(5);
        });
  });
});

suite("직접 입력 (CASE-838)", () => {
  it("무엇을 넣어도 기준은 정렬된 뒤의 자리에 앉고, 앞은 모두 작고 뒤는 모두 작지 않다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [keys] = values as [number[]];
      const pivot = keys[keys.length - 1];
      const line = keysOf(frames[frames.length - 1].state.line);
      const at = keys.filter((k) => k < pivot).length;
      expect(line[at], label).toBe(pivot);
      expect(
        line.slice(0, at).every((k) => k < pivot),
        label,
      ).toBe(true);
      expect(
        line.slice(at).every((k) => k >= pivot),
        label,
      ).toBe(true);
      expect([...line].sort(), label).toEqual([...keys].sort());
    }
  });
});
