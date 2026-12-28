import { describe, expect, it } from "vitest";
import { ALL, CELLS, EACH, FARTHEST, SHOPS, TIED, TOWN, best, scenarios } from "./frames";
import { cells, spread } from "../bfs-on-a-grid/grid";

const [each, all, zones] = scenarios("ko");

describe("여러 곳에서 한꺼번에 (DSA-001)", () => {
  it("CASE-594: 한 번에 번진 수는 따로 세 바퀴 돌아 가장 작은 것을 남긴 수와 같다", () => {
    for (const x of cells(TOWN)) expect(ALL.dist.get(x)).toBe(best(3, x));
    expect(CELLS).toBe(77);
    expect(ALL.looked).toBe(77);
    expect(each.frames.map((f) => f.state.looked)).toEqual([0, 77, 154, 231]);
    expect(all.frames.at(-1)?.state.looked).toBe(77);
    expect(FARTHEST).toBe(5);
  });

  it("칸의 색은 가장 가까운 약국 가운데 하나다", () => {
    for (const x of cells(TOWN)) {
      const mine = SHOPS.indexOf(ALL.owner.get(x)!);
      expect(EACH[mine].get(x)).toBe(ALL.dist.get(x));
    }
  });

  it("두 약국에서 똑같이 먼 칸은 다섯이고, 줄에 먼저 선 약국의 색이 된다", () => {
    expect(TIED).toHaveLength(5);
    for (const x of TIED) {
      const first = EACH.findIndex((e) => e.get(x) === ALL.dist.get(x));
      expect(ALL.owner.get(x)).toBe(SHOPS[first]);
    }
    expect(zones.frames.at(-1)?.state.ties).toBe(true);
  });

  it("출발점 차례를 바꿔도 거리는 그대로다", () => {
    const other = spread(TOWN, [...SHOPS].reverse()).dist;
    for (const x of cells(TOWN)) expect(other.get(x)).toBe(ALL.dist.get(x));
  });
});
