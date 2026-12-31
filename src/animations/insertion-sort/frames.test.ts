import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import { cardsOf, insertionSort, inversions, keysOf, type Card } from "./cards";
import { MIXED, NEARLY, REVERSED, input, scenarios } from "./frames";

const sorted = (keys: readonly number[]) => [...keys].sort((a, b) => a - b);

suite("삽입 정렬 (CASE-575)", () => {
  it("세 줄에서 견준 횟수와 민 횟수가 장면의 설명과 같다", () => {
    const of = (keys: readonly number[]) => insertionSort(cardsOf(keys));
    expect([of(MIXED).compares, of(MIXED).shifts]).toEqual([9, 6]);
    expect([of(NEARLY).compares, of(NEARLY).shifts]).toEqual([6, 1]);
    expect([of(REVERSED).compares, of(REVERSED).shifts]).toEqual([15, 15]);
    expect(of(MIXED).steps.map((s) => s.compared.length)).toEqual([1, 1, 3, 4]);
  });

  it("미는 횟수는 뒤집힌 쌍의 수와 같고, 견주는 횟수는 거기에 카드 수를 더한 것을 넘지 않는다", () => {
    let seed = 7;
    const next = () => (seed = (seed * 48271) % 2147483647);
    for (let round = 0; round < 200; round++) {
      const keys = Array.from({ length: 1 + (next() % 12) }, () => next() % 9);
      const out = insertionSort(cardsOf(keys));
      expect(keysOf(out.line)).toEqual(sorted(keys));
      expect(out.shifts).toBe(inversions(keys));
      expect(out.compares).toBeGreaterThanOrEqual(out.shifts);
      expect(out.compares).toBeLessThanOrEqual(out.shifts + keys.length - 1);
    }
  });

  it("값이 같으면 밀지 않아 처음 차례가 지켜진다", () => {
    const cards: Card[] = [5, 3, 5, 3, 5].map((key, i) => ({ id: `t${i}`, key }));
    expect(insertionSort(cards).line.map((c) => c.id)).toEqual(["t1", "t3", "t0", "t2", "t4"]);
  });

  it("장면의 칸은 늘 같은 카드들이고, 앞의 sorted 칸은 정렬되어 있다", () => {
    for (const s of scenarios("ko"))
      for (const { state } of s.frames) {
        const here = state.slots.flatMap((c) => (c ? [c] : []));
        const all = state.held ? [...here, state.held.card] : here;
        expect(sorted(keysOf(all))).toEqual(
          sorted(keysOf(s.frames[0].state.slots.flatMap((c) => (c ? [c] : [])))),
        );
        const front = state.slots.slice(0, state.sorted).flatMap((c) => (c ? [c.key] : []));
        expect(front).toEqual(sorted(front));
        if (state.held) expect(state.slots[state.held.at]).toBeNull();
      }
  });
});

suite("직접 입력 (CASE-838)", () => {
  it("무엇을 넣어도 정렬로 끝나고, 같은 값은 적은 차례 그대로이고, 견준 횟수는 셈과 같다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [keys] = values as [number[]];
      const { state } = frames[frames.length - 1];
      const line = state.slots as Card[];
      expect(keysOf(line), label).toEqual(sorted(keys));
      // 카드의 id 는 적은 차례다(c0, c1, ...)
      for (const [i, card] of line.entries())
        if (i > 0 && line[i - 1].key === card.key)
          expect(line[i - 1].id < card.id, label).toBe(true);
      expect(state.count, label).toBe(insertionSort(cardsOf(keys)).compares);
    }
  });
});
