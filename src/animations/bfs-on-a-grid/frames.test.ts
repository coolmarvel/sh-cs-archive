import { describe, expect, it } from "vitest";
import { BACK, DIST, EXIT, HUB, LENGTH, MAZE, START, ring, scenarios } from "./frames";
import { around, at, cells, open, spread, stepDown } from "./grid";

const [look, wave, path] = scenarios("ko");

describe("미로와 격자 (DSA-001)", () => {
  it("CASE-592: 이웃은 막히지 않은 옆 칸이고, 구석은 하나, 가운데 칸은 셋이다", () => {
    expect(around(MAZE, START)).toEqual(["1,0"]);
    expect(around(MAZE, HUB)).toEqual(["2,1", "3,2", "1,2"]);
    expect(around(MAZE, EXIT)).toEqual(["6,3"]);
    expect(look.frames[1].state.near).toHaveLength(3);
  });

  it("출구까지 열 걸음이고, 여덟 걸음까지는 비어 있다", () => {
    expect(LENGTH).toBe(10);
    expect(wave.frames.map((f) => f.state.reach)).toEqual([0, 2, 4, 6, 8, 10]);
    expect(ring(1)).toEqual(["1,0"]);
    expect(ring(2)).toEqual(["2,0"]);
    // 세 걸음에서 막다른 칸과 아래로 갈라진다
    expect(ring(3)).toEqual(["3,0", "2,1"]);
    expect(ring(6).length).toBeGreaterThan(1);
  });

  it("되돌아온 길은 거리가 하나씩 작아지고 옆 칸으로만 간다", () => {
    expect(BACK).toHaveLength(11);
    expect(BACK.map((x) => DIST.get(x))).toEqual([10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]);
    BACK.slice(1).forEach((x, i) => expect(around(MAZE, BACK[i])).toContain(x));
    expect(path.frames.map((f) => f.state.path.length)).toEqual([1, 3, 7, 11]);
    expect(DIST.get(path.frames[1].state.path[2])).toBe(8);
    expect(DIST.get(path.frames[2].state.path[6])).toBe(4);
  });

  it("빈 판에서 거리는 가로와 세로로 떨어진 칸 수를 더한 것이다", () => {
    const g = open(9, 6);
    const { dist } = spread(g, ["2,1"]);
    for (const x of cells(g)) {
      const [c, r] = at(x);
      expect(dist.get(x)).toBe(Math.abs(c - 2) + Math.abs(r - 1));
      expect(stepDown(g, dist, x)).toHaveLength(dist.get(x)! + 1);
    }
  });
});
