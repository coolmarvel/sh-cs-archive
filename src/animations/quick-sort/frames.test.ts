import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import { cardsOf, keysOf } from "../insertion-sort/cards";
import { keepsOrder } from "../stable-sort/frames";
import { SEVEN, SIX, input, layersOf, scenarios } from "./frames";
import { lastOne, middleOfThree, quickSort, settled } from "./sort";

suite("퀵 정렬 (CASE-581)", () => {
  it("여섯 장은 5, 1, 2, 7 의 차례로 기준이 앉고 아홉 번 견준다", () => {
    const { line, steps, compares } = quickSort(cardsOf(SIX));
    expect(steps.map((s) => s.line[s.at].key)).toEqual([5, 1, 2, 7]);
    expect(steps.map((s) => keysOf(s.line))).toEqual([
      [2, 4, 1, 5, 9, 7],
      [1, 4, 2, 5, 9, 7],
      [1, 2, 4, 5, 9, 7],
      [1, 2, 4, 5, 7, 9],
    ]);
    expect([keysOf(line), compares]).toEqual([[1, 2, 4, 5, 7, 9], 9]);
  });

  it("일곱 장이 고르게 갈리면 두 층에서 여섯 번과 네 번 견준다", () => {
    const rows = layersOf(cardsOf(SEVEN));
    expect(rows.map((r) => r.compares)).toEqual([null, 6, 4]);
    expect(rows.map((r) => keysOf(r.line))).toEqual([
      [6, 3, 7, 1, 5, 2, 4],
      [3, 1, 2, 4, 5, 7, 6],
      [1, 2, 3, 4, 5, 6, 7],
    ]);
    expect(rows[2].groups.every((g) => g === "home")).toBe(true);
  });

  it("앉은 카드는 끝까지 그 칸에 있고, 어떤 줄이든 정렬된다", () => {
    let seed = 41;
    const next = () => (seed = (seed * 48271) % 2147483647);
    for (let round = 0; round < 300; round++) {
      const cards = cardsOf(Array.from({ length: next() % 12 }, () => next() % 9));
      for (const rule of [lastOne, middleOfThree]) {
        const { line, steps } = quickSort(cards, rule);
        expect(keysOf(line)).toEqual(keysOf(cards).sort((a, b) => a - b));
        steps.forEach((s, k) =>
          settled(steps, k, cards.length).forEach((done, i) => {
            if (done) expect(s.line[i].id).toBe(line[i].id);
          }),
        );
      }
    }
  });

  it("같은 두 장의 차례가 뒤집힌다", () => {
    const cards = [
      { id: "2a", key: 2 },
      { id: "one", key: 1 },
      { id: "2b", key: 2 },
    ];
    const { line } = quickSort(cards);
    expect(line.map((c) => c.id)).toEqual(["one", "2b", "2a"]);
    expect(keepsOrder(cards, line)).toBe(false);
    const shown = scenarios("ko")[2].frames.map((f) =>
      f.state.view === "row" ? f.state.line : [],
    );
    expect(shown[shown.length - 1].map((c) => c.id)).toEqual(line.map((c) => c.id));
  });
});

suite("직접 입력 (CASE-838)", () => {
  it("무엇을 넣어도 정렬로 끝나고, 견준 횟수는 모든 짝의 수를 넘지 않는다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [keys] = values as [number[]];
      const { state } = frames[frames.length - 1];
      if (state.view !== "row") throw new Error("한 줄로 끝나야 한다");
      expect(keysOf(state.line), label).toEqual([...keys].sort((a, b) => a - b));
      expect(new Set(state.groups), label).toEqual(new Set(["home"]));
      expect(state.count, label).toBeLessThanOrEqual((keys.length * (keys.length - 1)) / 2);
    }
  });
});
