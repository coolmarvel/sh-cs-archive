import { describe, expect, it } from "vitest";
import { ROADS, costOf, scenarios } from "./frames";
import { MAP, PEOPLE, bfs, lineId, neighbors, walkBack, type Graph } from "./graph";

const [draw, move, roads] = scenarios("ko");

describe("그래프: 점과 선 (DSA-001)", () => {
  it("CASE-587: 이웃의 수를 모두 더하면 선의 두 배다", () => {
    expect(neighbors(PEOPLE, "Cho")).toEqual(["Ann", "Ben", "Dan"]);
    expect(draw.frames[3].state.near).toEqual(["Ann", "Ben", "Dan"]);
    for (const g of [PEOPLE, MAP]) {
      const sum = g.dots.reduce((n, id) => n + neighbors(g, id).length, 0);
      expect(sum).toBe(2 * g.lines.length);
    }
    expect(PEOPLE.dots.map((id) => neighbors(PEOPLE, id).length)).toEqual([2, 2, 3, 2, 1]);
    expect(draw.frames[4].state.sum).toBe("2 + 2 + 3 + 2 + 1 = 10");
  });

  it("자리를 바꿔도 이어진 짝은 그대로다", () => {
    for (const f of move.frames) expect(f.state.lines).toEqual(PEOPLE.lines);
    expect(new Set(move.frames.map((f) => f.state.shape)).size).toBe(3);
  });

  it("C 에서 A 로 바로 가는 길은 없고, 바로 가는 길보다 B 를 거치는 길이 빠르다", () => {
    expect(ROADS.some(([a, b]) => a === "C" && b === "A")).toBe(false);
    expect(costOf(["C", "D", "A"])).toBe(7);
    expect(costOf(["A", "C"])).toBe(9);
    expect(costOf(["A", "B", "C"])).toBe(7);
    expect(roads.frames[4].state.sum).toBe("3 + 4 = 7");
    expect(roads.frames[2].state.good).toEqual([lineId("C", "D"), lineId("D", "A")]);
  });

  it("함께 쓰는 너비 우선 탐색: 거리는 모든 길을 다 따져 본 것과 같다", () => {
    // 견줄 답: 선을 되풀이해 훑으며 거리를 줄인다
    const slow = (g: Graph, s: string) => {
      const d: Record<string, number> = Object.fromEntries(g.dots.map((id) => [id, Infinity]));
      d[s] = 0;
      for (let i = 0; i < g.dots.length; i++)
        for (const [a, b] of g.lines) {
          d[b] = Math.min(d[b], d[a] + 1);
          d[a] = Math.min(d[a], d[b] + 1);
        }
      return Object.fromEntries(Object.entries(d).filter(([, x]) => x < Infinity));
    };
    let seed = 7;
    const rand = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let round = 0; round < 60; round++) {
      const dots = Array.from({ length: 9 }, (_, i) => String.fromCharCode(65 + i));
      const lines = dots.flatMap((a, i) =>
        dots.slice(i + 1).flatMap((b) => (rand() < 0.22 ? [[a, b] as const] : [])),
      );
      const g = { dots, lines };
      const steps = bfs(g, ["A"]);
      const last = steps[steps.length - 1];
      expect(last.dist).toEqual(slow(g, "A"));
      // 점마다 많아야 한 번 줄에 서고, 되짚은 길의 길이가 거리와 같다
      const queued = steps.flatMap((x) => x.added);
      expect(new Set(queued).size).toBe(queued.length);
      for (const id of queued) {
        const path = walkBack(last.from, id);
        expect(path[path.length - 1]).toBe("A");
        expect(path.length - 1).toBe(last.dist[id]);
      }
    }
  });
});
