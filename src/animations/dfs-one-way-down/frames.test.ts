import { describe, expect, it } from "vitest";
import { MAZE_STEPS, OTHER, STEPS, scenarios } from "./frames";
import { entered, exited, pathTo, walk } from "./walk";
import { EXIT, LENGTH } from "../bfs-on-a-grid/frames";
import { MAP, joined, neighbors } from "../graph-dots-and-lines/graph";

const [graph, maze, other] = scenarios("ko");

describe("깊이 우선 탐색 (DSA-002)", () => {
  it("CASE-595: 들어간 차례는 A B D E C F G, 나온 차례는 D G F C E B A 다", () => {
    expect(entered(STEPS).join("")).toBe("ABDECFG");
    expect(exited(STEPS).join("")).toBe("DGFCEBA");
    expect(graph.frames.map((f) => f.state.path.join(""))).toEqual([
      "A",
      "AB",
      "ABD",
      "AB",
      "ABE",
      "ABEC",
      "ABECF",
      "ABECFG",
      "",
    ]);
    expect(pathTo(STEPS, "C")).toHaveLength(4);
  });

  it("막힌 곳에는 처음 보는 이웃이 없고, 되돌아온 곳에서만 이어서 간다", () => {
    for (const start of MAP.dots)
      for (const backward of [false, true]) {
        const steps = walk(MAP, start, backward);
        expect(new Set(entered(steps)).size).toBe(7);
        for (const s of steps) {
          for (let i = 1; i < s.path.length; i++)
            expect(joined(MAP, s.path[i - 1], s.path[i])).toBe(true);
          if (s.kind === "out")
            expect(neighbors(MAP, s.who).every((w) => s.seen.includes(w))).toBe(true);
        }
      }
  });

  it("미로에서는 두 번 막히고 E 까지 열 걸음이다", () => {
    expect(maze.frames.map((f) => f.state.path.length - 1)).toEqual([0, 3, 10, 7, 10]);
    expect(MAZE_STEPS[MAZE_STEPS.length - 1].who).toBe(EXIT);
    expect(maze.frames.at(-1)?.state.path).toHaveLength(LENGTH + 1);
    expect(maze.frames.at(-1)?.state.left).toEqual(["3,0", "6,0", "5,0", "5,1"]);
  });

  it("이름이 뒤인 곳부터 가면 한 번도 막히지 않는다", () => {
    expect(entered(OTHER).join("")).toBe("ACFGEBD");
    expect(other.frames.map((f) => f.state.path.join(""))).toEqual([
      "AC",
      "ACFG",
      "ACFGEB",
      "ACFGEBD",
    ]);
  });
});
