import { describe as suite, expect, it } from "vitest";
import { LINES, NODES, NODE_CELLS, PER_LINE, VALUES, lineOf, readAll, scenarios } from "./frames";

suite("캐시 줄: 이어진 것은 함께 온다 (CASE-543)", () => {
  const [array, nodes] = scenarios("ko");

  it("배열은 한 줄에 여덟 개씩 와서 열여섯 개에 두 번만 기다린다", () => {
    expect(PER_LINE).toBe(8);
    expect(array.frames.map((f) => [f.state.read, f.state.waits])).toEqual([
      [0, 0],
      [1, 1],
      [8, 1],
      [9, 2],
      [16, 2],
    ]);
    expect(VALUES).toHaveLength(16);
  });

  it("흩어진 노드는 하나마다 한 번씩 기다린다", () => {
    expect(nodes.frames.map((f) => [f.state.read, f.state.waits])).toEqual([
      [0, 0],
      [1, 1],
      [2, 2],
      [4, 4],
    ]);
    // 노드는 줄을 넘지 않고, 네 노드가 네 줄에 하나씩 있다
    for (const n of NODES) expect(lineOf(n.cell)).toBe(lineOf(n.cell + NODE_CELLS - 1));
    expect(new Set(NODES.map((n) => lineOf(n.cell))).size).toBe(LINES);
    // 메모리에 놓인 차례와 목록의 차례가 다르다
    expect(NODES.map((n) => n.cell)).not.toEqual(
      [...NODES.map((n) => n.cell)].sort((a, b) => a - b),
    );
  });

  it("같은 네 값이 배열에 붙어 있으면 한 번이다", () => {
    expect(readAll([0, 1, 2, 3]).waits).toBe(1);
  });
});
