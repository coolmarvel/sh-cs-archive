import { describe, expect, it } from "vitest";
import { CHAIN, LONG, LUCKY, SHORT, TREE, busiest, scenarios } from "./frames";
import { EXIT, LENGTH, MAZE, START } from "../bfs-on-a-grid/frames";
import { around } from "../bfs-on-a-grid/grid";

const [path, hold, jobs] = scenarios("ko");

describe("깊은 쪽과 넓은 쪽 (DSA-002)", () => {
  it("CASE-602: 너비 우선의 길은 열 걸음, 깊이 우선의 길은 보는 차례에 따라 다르다", () => {
    expect(SHORT.length - 1).toBe(LENGTH);
    expect([LONG.length - 1, LUCKY.length - 1]).toEqual([18, 10]);
    for (const way of [[...SHORT].reverse(), LONG, LUCKY]) {
      expect([way[0], way.at(-1)]).toEqual([START, EXIT]);
      way.slice(1).forEach((x, i) => expect(around(MAZE, way[i])).toContain(x));
    }
    expect(path.frames).toHaveLength(4);
  });

  it("가장 많이 들고 있는 수는 한 줄에서 1 대 8, 나무에서 8 대 4 다", () => {
    const most = [CHAIN, TREE].map((g) => [
      busiest(g, "wide").held.length,
      busiest(g, "deep").held.length,
    ]);
    expect(most).toEqual([
      [1, 8],
      [8, 4],
    ]);
    expect(hold.frames.map((f) => f.state.held.length)).toEqual([1, 8, 8, 4]);
    // 나무에서 줄에 선 여덟은 맨 아래 층이다
    expect(busiest(TREE, "wide").held).toEqual(TREE.dots.slice(7));
    expect(jobs.frames.map((f) => f.state.rows)).toEqual([1, 2, 3, 4]);
  });
});
