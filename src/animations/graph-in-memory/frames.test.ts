import { describe, expect, it } from "vitest";
import { SIZES, SMALL, listCells, scenarios } from "./frames";
import { MAP, PEOPLE, joined, neighbors } from "../graph-dots-and-lines/graph";

const [list, table, size] = scenarios("ko");

describe("그래프 담기 (DSA-001)", () => {
  it("CASE-588: 이웃 목록은 선마다 두 칸, 표는 점의 제곱만큼 칸을 쓴다", () => {
    for (const g of [SMALL, PEOPLE, MAP]) expect(listCells(g)).toBe(2 * g.lines.length);
    expect(listCells(SMALL)).toBe(8);
    const cells = SMALL.dots.flatMap((a) => SMALL.dots.map((b) => joined(SMALL, a, b)));
    expect(cells).toHaveLength(16);
    expect(cells.filter(Boolean)).toHaveLength(8);
  });

  it("방향이 없으면 표는 대각선을 사이에 두고 똑같다", () => {
    for (const a of SMALL.dots)
      for (const b of SMALL.dots) expect(joined(SMALL, a, b)).toBe(joined(SMALL, b, a));
  });

  it("A 와 D 는 이어지지 않았고, D 의 이웃은 하나뿐이다", () => {
    expect(joined(SMALL, "A", "D")).toBe(false);
    expect(neighbors(SMALL, "D")).toEqual(["C"]);
    expect(neighbors(SMALL, "C")).toEqual(["A", "B", "D"]);
    expect(list.frames[4].state.ask).toEqual(["A", "D"]);
    expect(table.frames[3].state.ask).toEqual(["A", "D"]);
  });

  it("점마다 이웃이 열이면 목록과 표의 칸 수는 천과 만, 십만과 일억, 천만과 일조다", () => {
    expect(SIZES.map((x) => [x.list, x.table])).toEqual([
      [1_000, 10_000],
      [100_000, 100_000_000],
      [10_000_000, 1_000_000_000_000],
    ]);
    expect(size.frames.map((f) => f.state.rows)).toEqual([0, 1, 2, 3]);
  });
});
