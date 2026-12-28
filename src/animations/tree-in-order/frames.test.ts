import { describe, expect, it } from "vitest";
import { TREE } from "../bst-find-and-insert/frames";
import { build, height, inOrder, keysOf, type Node } from "../bst-find-and-insert/tree";
import { nextOf, scenarios } from "./frames";

const [all, next] = scenarios("ko");

describe("차례로 돌기 (DSA-009)", () => {
  it("CASE-552: 왼쪽, 나, 오른쪽 차례로 적으면 정렬된 차례다", () => {
    expect(keysOf(TREE)).toEqual([20, 30, 40, 50, 60, 70, 80]);
    expect(all.frames.map((f) => f.state.out.length)).toEqual([0, 0, 1, 3, 4, 6, 7]);
    for (const f of all.frames)
      expect(f.state.out).toEqual(keysOf(TREE).slice(0, f.state.out.length));
  });

  it("기다리는 노드는 아직 적히지 않았고, 적힌 모든 값보다 크다", () => {
    for (const { state } of all.frames)
      for (const id of state.waiting) {
        const key = Number(id.slice(1));
        for (const written of state.out) expect(written).toBeLessThan(key);
      }
  });

  it("나를 먼저 적은 차례로 넣으면 모양까지 같고, 작은 것부터 넣으면 한 줄이 된다 (레슨의 표)", () => {
    const pre = (t: Node | null): number[] => (t ? [t.key, ...pre(t.left), ...pre(t.right)] : []);
    const post = (t: Node | null): number[] =>
      t ? [...post(t.left), ...post(t.right), t.key] : [];
    expect(pre(TREE)).toEqual([50, 30, 20, 40, 70, 60, 80]);
    expect(post(TREE)).toEqual([20, 40, 30, 60, 80, 70, 50]);
    const other = build(8, 3, 12, 1, 6, 10, 14, 4, 7, 9);
    for (const t of [TREE, other]) {
      expect(build(...pre(t))).toEqual(t);
      expect(height(build(...keysOf(t)))).toBe(keysOf(t).length);
    }
  });

  it("다음 값: 오른쪽이 있으면 그 안의 맨 왼쪽, 없으면 처음으로 왼쪽에서 올라온 조상", () => {
    expect(nextOf(TREE, 40)?.key).toBe(50);
    expect(nextOf(TREE, 50)?.key).toBe(60);
    expect(nextOf(TREE, 80)).toBeNull();
    expect(next.frames[2].state.answer).toBe("n50");
    expect(next.frames[4].state.answer).toBe("n60");
    const other = build(8, 3, 12, 1, 6, 10, 14, 4, 7, 9);
    const row = inOrder(other).map((n) => n.key);
    row.forEach((key, i) => expect(nextOf(other, key)?.key ?? null).toBe(row[i + 1] ?? null));
  });
});
