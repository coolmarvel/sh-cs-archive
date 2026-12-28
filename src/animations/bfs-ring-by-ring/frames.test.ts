import { describe, expect, it } from "vitest";
import { DIST, RINGS, STEPS, scenarios } from "./frames";
import { MAP, bfs, neighbors } from "../graph-dots-and-lines/graph";

const [rings, queue, inside] = scenarios("ko");

describe("너비 우선 탐색 (DSA-001)", () => {
  it("CASE-589: 겹은 A, B C, D E F, G 이고 꺼내는 차례는 A 부터 G 까지다", () => {
    expect(RINGS).toEqual([["A"], ["B", "C"], ["D", "E", "F"], ["G"]]);
    expect(STEPS.slice(1).map((x) => x.out)).toEqual(["A", "B", "C", "D", "E", "F", "G"]);
    expect(rings.frames.map((f) => Object.keys(f.state.dist).length)).toEqual([1, 3, 6, 7]);
    expect(queue.frames.map((f) => f.state.queue.join(""))).toEqual([
      "A",
      "BC",
      "CDE",
      "DEF",
      "EF",
      "FG",
      "G",
      "",
    ]);
  });

  it("C 를 꺼낼 때 E 는 이미 찾은 곳이라 다시 서지 않는다", () => {
    expect(neighbors(MAP, "C")).toEqual(["A", "E", "F"]);
    expect(queue.frames[3].state.added).toEqual(["F"]);
    const queued = STEPS.flatMap((x) => x.added);
    expect(new Set(queued).size).toBe(queued.length);
  });

  it("줄에 선 거리는 줄어들지 않고, 맨 앞과 맨 뒤의 차이는 많아야 1 이다", () => {
    for (const start of MAP.dots)
      for (const { queue: q, dist } of bfs(MAP, [start])) {
        const d = q.map((id) => dist[id]);
        expect([...d].sort((a, b) => a - b)).toEqual(d);
        if (d.length) expect(d[d.length - 1] - d[0]).toBeLessThanOrEqual(1);
      }
    expect(inside.frames.map((f) => f.state.queue.map((id) => DIST[id]).join(""))).toEqual([
      "11",
      "122",
      "222",
      "23",
    ]);
  });
});
