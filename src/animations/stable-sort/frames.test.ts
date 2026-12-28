import { describe as suite, expect, it } from "vitest";
import { insertionSort } from "../insertion-sort/cards";
import { mergeSort } from "../merge-two-runs/merge";
import { BY_NAME, JUMBLED, keepsOrder, scenarios, selectionSort } from "./frames";

const names = (cards: readonly { id: string }[]) => cards.map((c) => c.id).join(" ");

suite("안정 정렬 (CASE-578)", () => {
  it("삽입 정렬과 병합 정렬은 값이 같은 짝의 차례를 지킨다", () => {
    for (const line of [insertionSort(BY_NAME).line, mergeSort(BY_NAME).line]) {
      expect(names(line)).toBe("fig plum lime apple kiwi");
      expect(keepsOrder(BY_NAME, line)).toBe(true);
    }
  });

  it("맞바꾸는 정렬은 apple 과 kiwi 의 차례를 잃는다", () => {
    const { line, steps } = selectionSort(BY_NAME);
    expect(names(line)).toBe("fig plum lime kiwi apple");
    expect(steps.map((s) => s.swapped)).toEqual([
      ["fig", "apple"],
      ["plum", "apple"],
      ["lime", "kiwi"],
      null,
    ]);
    expect(keepsOrder(BY_NAME, line)).toBe(false);
  });

  it("덜 중요한 기준부터 두 번 안정 정렬하면 두 기준이 다 맞는다", () => {
    const named = insertionSort(JUMBLED, (a, b) => a.id < b.id).line;
    const both = insertionSort(named).line;
    const wanted = [...JUMBLED].sort((a, b) => a.key - b.key || (a.id < b.id ? -1 : 1));
    expect(names(both)).toBe(names(wanted));
    const wrongWay = insertionSort(insertionSort(JUMBLED).line, (a, b) => a.id < b.id).line;
    expect(names(wrongWay)).not.toBe(names(wanted));
  });

  it("장면의 카드는 늘 같은 다섯이고, 마지막 단계의 판정이 실제와 같다", () => {
    for (const s of scenarios("ko")) {
      const start = s.frames[0].state.line;
      for (const { state } of s.frames)
        expect([...state.line].map((c) => c.id).sort()).toEqual([...start].map((c) => c.id).sort());
      const end = s.frames[s.frames.length - 1].state;
      if (end.note === "kept") expect(keepsOrder(start, end.line)).toBe(true);
      if (end.note === "lost") expect(keepsOrder(start, end.line)).toBe(false);
    }
  });
});
