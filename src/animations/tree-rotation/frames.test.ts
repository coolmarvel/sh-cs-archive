import { describe, expect, it } from "vitest";
import {
  build,
  height,
  inOrder,
  keysOf,
  rotateLeft,
  rotateRight,
  shape,
} from "../bst-find-and-insert/tree";
import { INNER, OUTER, scenarios } from "./frames";

const [once, twice] = scenarios("ko");

describe("회전 (DSA-009)", () => {
  it("CASE-556: 왼쪽 회전으로 50 이 올라가고 40 의 부모가 30 으로 바뀐다. 차례는 그대로다", () => {
    const turned = rotateLeft(OUTER, "n30");
    expect(shape(OUTER)).toBe("30(20 50(40 60(- 70)))");
    expect(shape(turned)).toBe("50(30(20 40) 60(- 70))");
    expect([height(OUTER), height(turned)]).toEqual([4, 3]);
    expect(keysOf(turned)).toEqual(keysOf(OUTER));
    expect(rotateRight(turned, "n50")).toEqual(OUTER);
    expect(once.frames.map((f) => f.state.height)).toEqual([4, 4, 3, 3, 4]);
  });

  it("꺾인 줄은 한 번 돌려서는 낮아지지 않고, 펴고 나서 돌리면 낮아진다", () => {
    expect(shape(rotateLeft(INNER, "n30"))).toBe("50(30(- 40) -)");
    expect(twice.frames.map((f) => f.state.height)).toEqual([3, 3, 3, 2]);
    expect(shape(rotateLeft(rotateRight(INNER, "n50"), "n30"))).toBe("40(30 50)");
  });

  it("돌릴 수 있는 모든 노드에서 돌려도 차례가 같고, 부모가 바뀌는 노드는 많아야 셋이다", () => {
    const tree = build(50, 20, 80, 10, 30, 70, 90, 25, 35, 65);
    const parents = (t: typeof tree) => {
      const map = new Map<number, number | null>([[t.key, null]]);
      for (const n of inOrder(t)) for (const c of [n.left, n.right]) if (c) map.set(c.key, n.key);
      return map;
    };
    const before = parents(tree);
    for (const n of inOrder(tree))
      for (const [child, turn] of [
        [n.right, rotateLeft],
        [n.left, rotateRight],
      ] as const) {
        if (!child) continue;
        const next = turn(tree, n.id);
        expect(keysOf(next)).toEqual(keysOf(tree));
        const after = parents(next);
        const moved = [...before].filter(([key, parent]) => after.get(key) !== parent);
        expect(moved.length).toBeLessThanOrEqual(3);
      }
  });
});
