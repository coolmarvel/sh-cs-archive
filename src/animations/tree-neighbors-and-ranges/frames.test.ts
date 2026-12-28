import { describe, expect, it } from "vitest";
import { TREE } from "../bst-find-and-insert/frames";
import { build, inOrder, keysOf, type Node } from "../bst-find-and-insert/tree";
import { neighbors, range, scenarios } from "./frames";

const [near, span] = scenarios("ko");

describe("이웃과 구간 (DSA-009)", () => {
  it("CASE-553: 45 를 찾아 내려온 길에 40 과 50 이 있다", () => {
    expect(neighbors(TREE, 45)).toEqual([
      { at: "n50", below: null, above: 50 },
      { at: "n30", below: 30, above: 50 },
      { at: "n40", below: 40, above: 50 },
    ]);
    expect(near.frames.at(-1)?.state).toMatchObject({ below: 40, above: 50, done: true });
  });

  it("모든 물음에서 가장 가까운 값과 같다. 있는 값이면 둘 다 자기다", () => {
    const tree = build(50, 20, 80, 10, 30, 70, 90, 25, 35, 65);
    const keys = keysOf(tree);
    for (let x = 0; x <= 100; x += 1) {
      const last = neighbors(tree, x).at(-1);
      expect(last?.below ?? null).toBe(keys.filter((k) => k <= x).at(-1) ?? null);
      expect(last?.above ?? null).toBe(keys.find((k) => k >= x) ?? null);
    }
  });

  it("35 부터 65 까지는 40 50 60 이고, 20 과 80 은 보지 않는다", () => {
    const r = range(TREE, 35, 65);
    expect(r.out).toEqual([40, 50, 60]);
    expect(r.visited).toEqual(["n50", "n30", "n40", "n70", "n60"]);
    expect(r.skipped).toEqual(["n20", "n80"]);
    const last = span.frames.at(-1)?.state;
    expect(last?.out).toEqual(r.out);
    expect(last?.seen).toEqual(r.visited);
    expect(last?.skipped).toEqual(r.skipped);
  });

  it("CASE-259: 하위 트리의 노드 수를 적어 두면 45 보다 작은 값이 셋인 것을 내려가며 센다", () => {
    const size = (t: Node | null) => inOrder(t).length;
    // 오른쪽으로 갈 때마다 두고 온 왼쪽의 수에 지금 노드 하나를 더한다
    const less = (t: Node | null, x: number): number => {
      if (!t) return 0;
      return x > t.key ? size(t.left) + 1 + less(t.right, x) : less(t.left, x);
    };
    expect(less(TREE, 45)).toBe(3);
    for (let x = 0; x <= 100; x += 1)
      expect(less(TREE, x)).toBe(keysOf(TREE).filter((k) => k < x).length);
  });

  it("어떤 구간이든 걸러 낸 것과 같다", () => {
    const tree = build(50, 20, 80, 10, 30, 70, 90, 25, 35, 65);
    for (let lo = 0; lo <= 100; lo += 7)
      for (let hi = lo; hi <= 100; hi += 9)
        expect(range(tree, lo, hi).out).toEqual(keysOf(tree).filter((k) => k >= lo && k <= hi));
  });
});
