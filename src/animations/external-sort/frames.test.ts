import { describe as suite, expect, it } from "vitest";
import { cardsOf, keysOf } from "../insertion-sort/cards";
import { DISK, PIECES, ROOM, WAYS, mergePieces, piecesOf, roundsOf, scenarios } from "./frames";

suite("메모리보다 큰 줄 정렬하기 (CASE-586)", () => {
  it("열두 장을 네 장씩 정렬해 조각 셋을 만든다", () => {
    expect(piecesOf(cardsOf(DISK)).map(keysOf)).toEqual([
      [2, 5, 7, 11],
      [1, 4, 9, 12],
      [3, 6, 8, 10],
    ]);
  });

  it("조각마다 한 장씩만 메모리에 두고 합친다", () => {
    const { out, steps } = mergePieces(piecesOf(cardsOf(DISK)));
    expect(keysOf(out)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(steps.map((s) => s.front.map((c) => c?.key ?? 0)).slice(0, 2)).toEqual([
      [2, 4, 3],
      [5, 4, 3],
    ]);
    expect(steps[7].front.map((c) => c?.key)).toEqual([11, 9, 10]);
  });

  it("어떤 줄이든 정렬되고, 메모리에는 많아야 네 장이다", () => {
    let seed = 31;
    const next = () => (seed = (seed * 48271) % 2147483647);
    for (let round = 0; round < 100; round++) {
      const cards = cardsOf(Array.from({ length: next() % 13 }, () => next() % 20));
      const { out } = mergePieces(piecesOf(cards));
      expect(keysOf(out)).toEqual(keysOf(cards).sort((a, b) => a - b));
    }
    for (const s of scenarios("ko").slice(0, 2))
      for (const { state } of s.frames)
        if (state.view === "disk") {
          expect(state.memory).toHaveLength(ROOM);
          const all = [...state.source, ...state.memory, ...state.target].filter(Boolean);
          expect(new Set(all.map((c) => c!.id)).size).toBe(DISK.length);
          expect(all).toHaveLength(DISK.length);
        }
  });

  it("백 조각을 합치는 횟수", () => {
    expect(WAYS.map((w) => roundsOf(PIECES, w))).toEqual([[50, 25, 13, 7, 4, 2, 1], [10, 1], [1]]);
  });
});
