import { describe, expect, it } from "vitest";
import { APART, FROM_S, FROM_T, LINKS, S, T, crowd, found, scenarios, together } from "./frames";
import { MAP, bfs, neighbors, type Graph, type Id } from "../graph-dots-and-lines/graph";

const [one, both, people] = scenarios("ko");

/** 양쪽에서 번갈아 한 겹씩 번지는 너비 우선 탐색. 처음 만났을 때의 거리를 돌려준다 */
function meet(g: Graph, a: Id, b: Id): number | null {
  if (a === b) return 0;
  const dist = [new Map([[a, 0]]), new Map([[b, 0]])];
  let edge = [[a], [b]];
  for (let turn = 0; edge[0].length && edge[1].length; turn = 1 - turn) {
    const next: Id[] = [];
    for (const v of edge[turn])
      for (const w of neighbors(g, v)) {
        const other = dist[1 - turn].get(w);
        if (other !== undefined) return dist[turn].get(v)! + 1 + other;
        if (!dist[turn].has(w)) {
          dist[turn].set(w, dist[turn].get(v)! + 1);
          next.push(w);
        }
      }
    edge = edge.map((x, i) => (i === turn ? next : x));
  }
  return null;
}

describe("양쪽에서 찾기 (DSA-001)", () => {
  it("CASE-593: 한쪽에서는 85칸, 양쪽에서는 49칸을 찾고 만난다", () => {
    expect(APART).toBe(6);
    expect(one.frames.map((f) => found(f.state.a, f.state.b).size)).toEqual([1, 13, 41, 85]);
    expect(both.frames.map((f) => found(f.state.a, f.state.b).size)).toEqual([2, 10, 26, 49]);
    expect(found(6, -1).has(T)).toBe(true);
    expect(found(5, -1).has(T)).toBe(false);
  });

  it("만난 칸은 양쪽에서 세 걸음이고, 두 걸음씩일 때는 만나지 않는다", () => {
    expect(FROM_S.get("9,6")).toBe(3);
    expect(FROM_T.get("9,6")).toBe(3);
    expect(both.frames[3].state.meet).toBe("9,6");
    expect(found(2, 2).size).toBe(found(2, -1).size + found(-1, 2).size);
    expect(FROM_S.get(S)).toBe(0);
  });

  it("여섯 다리면 1,111,111명, 양쪽에서 세 다리씩이면 만난 사람을 한 번만 세어 2,221명이다", () => {
    expect(crowd(6)).toBe(1_111_111);
    expect(together(LINKS, -1)).toBe(crowd(6));
    expect(together(3, 3)).toBe(2_221);
    expect(Math.round(crowd(6) / together(3, 3))).toBe(500);
    expect(people.frames.map((f) => [f.state.a, f.state.b])).toEqual([
      [0, -1],
      [3, -1],
      [6, -1],
      [3, 3],
    ]);
  });

  it("처음 만났을 때의 거리가 가장 짧은 거리다", () => {
    let seed = 11;
    const rand = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    const graphs: Graph[] = [MAP];
    for (let round = 0; round < 80; round++) {
      const dots = Array.from({ length: 12 }, (_, i) => String.fromCharCode(65 + i));
      graphs.push({
        dots,
        lines: dots.flatMap((a, i) =>
          dots.slice(i + 1).flatMap((b) => (rand() < 0.16 ? [[a, b] as const] : [])),
        ),
      });
    }
    for (const g of graphs)
      for (const a of g.dots) {
        const { dist } = bfs(g, [a]).slice(-1)[0];
        for (const b of g.dots) expect(meet(g, a, b)).toBe(dist[b] ?? null);
      }
  });
});
