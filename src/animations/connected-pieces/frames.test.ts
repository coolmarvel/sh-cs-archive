import { describe, expect, it } from "vitest";
import { DOTS, GROWTH, ISLANDS, PARTS, PIECES, SEA, WIDER, scenarios } from "./frames";
import { bfs } from "../graph-dots-and-lines/graph";
import { cells, spread } from "../bfs-on-a-grid/grid";

const [number, islands, growth] = scenarios("ko");

describe("이어진 덩어리 세기 (DSA-002)", () => {
  it("CASE-601: 여덟 곳은 세 덩어리이고, 번호가 같은 곳끼리만 닿는다", () => {
    expect(PIECES).toEqual([
      ["A", "B", "C"],
      ["D", "E"],
      ["F", "G", "H"],
    ]);
    // 너비 우선으로 돌아도 같은 덩어리가 나온다
    for (const piece of PIECES)
      for (const x of piece)
        expect(Object.keys(bfs(PARTS, [x]).at(-1)!.dist).sort()).toEqual([...piece].sort());
    expect(number.frames.map((f) => f.state.found)).toEqual([0, 1, 2, 3, 3]);
  });

  it("섬은 다섯이고, 비스듬한 칸까지 치면 넷이다", () => {
    expect(ISLANDS.map((p) => p.length)).toEqual([3, 3, 1, 2, 3]);
    expect(ISLANDS.flat().sort()).toEqual(cells(SEA).sort());
    for (const land of ISLANDS)
      expect([...spread(SEA, [land[0]]).dist.keys()].sort()).toEqual([...land].sort());
    expect(WIDER.map((p) => p.length)).toEqual([3, 3, 3, 3]);
    expect(islands.frames.map((f) => f.state.found)).toEqual([0, 1, 2, 5, 4]);
  });

  it("가장 큰 덩어리는 선이 점의 절반을 넘으며 한꺼번에 커진다", () => {
    const share = GROWTH.map(([n, big]) => [n / DOTS, big / DOTS]);
    for (const [lines, part] of share) expect(part < 0.02).toBe(lines <= 0.5);
    expect(GROWTH[3][1] / GROWTH[2][1]).toBeGreaterThan(30);
    expect(growth.frames.at(-1)?.state.found).toBe(GROWTH.length);
  });
});
