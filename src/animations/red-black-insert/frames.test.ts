import { describe, expect, it } from "vitest";
import { height, keysOf, shape, type Node } from "../bst-find-and-insert/tree";
import { broken, grow, insertSteps } from "../red-black-rules/red-black";
import { scenarios } from "./frames";

const [turn, color, bent] = scenarios("ko");

describe("레드블랙 트리에 넣기 (DSA-009)", () => {
  it("CASE-558: 10 20 30 40 35 50 을 차례로 넣은 모양과 색", () => {
    const shapes: string[] = [];
    let tree: Node | null = null;
    for (const key of [10, 20, 30, 40, 35, 50]) {
      tree = insertSteps(tree, key).at(-1)?.tree ?? null;
      shapes.push(shape(tree));
    }
    expect(shapes).toEqual([
      "10B",
      "10B(- 20R)",
      "20B(10R 30R)",
      "20B(10B 30B(- 40R))",
      "20B(10B 35B(30R 40R))",
      "20B(10B 35R(30B 40B(- 50R)))",
    ]);
  });

  it("삼촌의 색에 따라 하는 일이 다르다", () => {
    const what = (keys: number[], key: number) =>
      insertSteps(grow(...keys), key).map((s) => s.what);
    expect(what([10, 20], 30)).toEqual(["insert", "raise", "paint"]);
    expect(what([10, 20, 30], 40)).toEqual(["insert", "recolor", "root"]);
    expect(what([10, 20, 30, 40], 35)).toEqual(["insert", "turn", "raise", "paint"]);
    expect(what([10, 20, 30, 40, 35], 50)).toEqual(["insert", "recolor"]);
  });

  it("장면의 첫 단계와 끝 단계는 규칙을 지키고, 그 사이에는 깨져 있다", () => {
    expect(turn.frames.map((f) => f.state.ok)).toEqual([true, false, false, true]);
    expect(color.frames.map((f) => f.state.ok)).toEqual([true, false, false, true]);
    expect(bent.frames.map((f) => f.state.ok)).toEqual([false, false, false, true]);
    expect(turn.frames.at(-1)?.state.blacks).toBe(1);
    expect(color.frames.at(-1)?.state.blacks).toBe(2);
    expect(bent.frames.at(-1)?.state.blacks).toBe(2);
  });

  it("빨간 선은 빨강 아래에 빨강이 있는 단계마다 있다", () => {
    const marks = (s: typeof turn) => s.frames.map((f) => f.state.clash);
    expect(marks(turn)).toEqual([[], ["n20", "n30"], ["n20", "n30"], []]);
    expect(marks(color)).toEqual([[], ["n30", "n40"], [], []]);
    expect(marks(bent)).toEqual([["n40", "n35"], ["n35", "n40"], ["n35", "n40"], []]);
  });

  it("섞은 차례와 정렬된 차례로 넣어도 규칙과 높이를 지키고, 한 번 넣을 때 회전은 많아야 두 번이다", () => {
    let seed = 7;
    const rnd = (n: number) => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return Math.floor((seed / 2147483648) * n);
    };
    for (let round = 0; round < 60; round += 1) {
      const n = 1 + rnd(60);
      const keys = Array.from({ length: n }, (_, i) => i + 1);
      if (round % 3)
        for (let i = n - 1; i > 0; i -= 1) {
          const j = rnd(i + 1);
          [keys[i], keys[j]] = [keys[j], keys[i]];
        }
      let tree: Node | null = null;
      for (const key of keys) {
        const steps = insertSteps(tree, key);
        tree = steps.at(-1)?.tree as Node;
        expect(broken(tree)).toEqual([]);
        expect(
          steps.filter((s) => s.what === "turn" || s.what === "raise").length,
        ).toBeLessThanOrEqual(2);
      }
      expect(keysOf(tree)).toEqual([...keys].sort((a, b) => a - b));
      expect(height(tree)).toBeLessThanOrEqual(2 * Math.log2(n + 1));
    }
  });
});
