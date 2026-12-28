import { describe as suite, expect, it } from "vitest";
import { cardsOf, insertionSort, type Card } from "../insertion-sort/cards";
import { mergeSort } from "../merge-two-runs/merge";
import {
  LEAVES,
  SPOTS,
  VALUES,
  ordersOf,
  questionsFor,
  scenarios,
  walk,
  type Name,
} from "./frames";

const permutations = (n: number): number[][] =>
  n === 0
    ? [[]]
    : permutations(n - 1).flatMap((p) =>
        Array.from({ length: n }, (_, i) => [...p.slice(0, i), n, ...p.slice(i)]),
      );

suite("견주기의 아래 한계 (CASE-583)", () => {
  it("나무의 잎은 여섯 차례를 한 번씩 담고, 가장 깊은 곳은 세 번째 물음 아래다", () => {
    expect([...LEAVES].sort()).toEqual(["ABC", "ACB", "BAC", "BCA", "CAB", "CBA"]);
    expect(Math.max(...SPOTS.map((s) => s.depth))).toBe(3);
    expect(SPOTS.filter((s) => s.leaf && s.depth === 2)).toHaveLength(2);
  });

  it("어떤 값을 넣어도 따라간 끝의 차례가 정렬한 것과 같다", () => {
    for (const [A, B, C] of permutations(3)) {
      const values: Record<Name, number> = { A, B, C };
      const leaf = SPOTS.find((s) => s.path === walk(values))!;
      const wanted = (["A", "B", "C"] as const)
        .slice()
        .sort((x, y) => values[x] - values[y])
        .join("");
      expect([leaf.leaf, leaf.text]).toEqual([true, wanted]);
    }
    expect(SPOTS.find((s) => s.path === walk(VALUES))!.text).toBe("BCA");
  });

  it("차례의 수와 적어도 필요한 물음의 수", () => {
    expect([2, 3, 4, 5, 8].map(ordersOf)).toEqual([2, 6, 24, 120, 40320]);
    expect([2, 3, 4, 5, 8].map(questionsFor)).toEqual([1, 3, 5, 7, 16]);
  });

  it("삽입 정렬도 병합 정렬도 가장 나쁠 때는 이 한계보다 적게 견주지 못한다", () => {
    const worst = (n: number, count: (line: Card[]) => number) =>
      Math.max(...permutations(n).map((p) => count(cardsOf(p))));
    const inserting = (line: Card[]) => insertionSort(line).compares;
    const merging = (line: Card[]) => mergeSort(line).compares.reduce((a, b) => a + b, 0);
    for (const n of [2, 3, 4, 5, 6])
      for (const count of [inserting, merging])
        expect(worst(n, count)).toBeGreaterThanOrEqual(questionsFor(n));
    // 네 장까지는 병합 정렬이 한계와 똑같은 횟수에 끝낸다
    expect([2, 3, 4].map((n) => worst(n, merging))).toEqual([1, 3, 5]);
  });

  it("따라가는 장면은 남은 차례가 셋, 둘, 하나로 준다", () => {
    const left = scenarios("ko")[1].frames.map(({ state }) =>
      state.view === "tree" ? state.leaves.length : -1,
    );
    expect(left).toEqual([0, 3, 2, 1]);
  });
});
