import { describe as suite, expect, it } from "vitest";
import { cardsOf, keysOf } from "../insertion-sort/cards";
import { APART, PAIR, TIES, scenarios } from "./frames";
import { merge, mergeSort } from "./merge";

const sorted = (keys: readonly number[]) => [...keys].sort((a, b) => a - b);

suite("두 줄 합치기 (CASE-576)", () => {
  it("장면의 두 줄은 다섯 번과 세 번 견준다", () => {
    const of = (p: { left: readonly number[]; right: readonly number[] }) =>
      merge(cardsOf(p.left, "l"), cardsOf(p.right, "r"));
    expect([keysOf(of(PAIR).out), of(PAIR).compares]).toEqual([[2, 3, 5, 6, 8, 9], 5]);
    expect([keysOf(of(APART).out), of(APART).compares]).toEqual([[1, 2, 3, 7, 8, 9], 3]);
    expect(of(PAIR).steps.map((s) => s.compared)).toEqual([true, true, true, true, true, false]);
  });

  it("값이 같으면 왼쪽이 먼저다", () => {
    expect(merge(TIES.left, TIES.right).out.map((c) => c.id)).toEqual(["l0", "r0", "r1", "l1"]);
  });

  it("견주는 횟수는 짧은 줄의 길이 이상, 모두 합친 수보다 하나 적은 것 이하다", () => {
    let seed = 11;
    const next = () => (seed = (seed * 48271) % 2147483647);
    for (let round = 0; round < 300; round++) {
      const a = sorted(Array.from({ length: 1 + (next() % 8) }, () => next() % 20));
      const b = sorted(Array.from({ length: 1 + (next() % 8) }, () => next() % 20));
      const m = merge(cardsOf(a, "l"), cardsOf(b, "r"));
      expect(keysOf(m.out)).toEqual(sorted([...a, ...b]));
      expect(m.compares).toBeGreaterThanOrEqual(Math.min(a.length, b.length));
      expect(m.compares).toBeLessThanOrEqual(a.length + b.length - 1);
    }
  });

  it("병합 정렬은 어떤 줄이든 정렬하고 값이 같은 것의 차례를 지킨다", () => {
    let seed = 5;
    const next = () => (seed = (seed * 48271) % 2147483647);
    for (let round = 0; round < 200; round++) {
      const cards = cardsOf(Array.from({ length: 1 + (next() % 20) }, () => next() % 6));
      const { line } = mergeSort(cards);
      expect(keysOf(line)).toEqual(sorted(keysOf(cards)));
      for (let k = 1; k < line.length; k++)
        if (line[k - 1].key === line[k].key)
          expect(cards.indexOf(line[k - 1])).toBeLessThan(cards.indexOf(line[k]));
    }
  });

  it("장면의 카드는 사라지거나 늘지 않는다", () => {
    for (const s of scenarios("en"))
      for (const { state } of s.frames)
        expect(state.left.length - state.i + state.right.length - state.j + state.out.length).toBe(
          state.left.length + state.right.length,
        );
  });
});
