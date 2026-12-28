import { describe, expect, it } from "vitest";
import { FLOOD, IN, OUT, run, scenarios, unmarked } from "./frames";
import { MAP, bfs, type Graph } from "../graph-dots-and-lines/graph";

const [inward, outward, none] = scenarios("ko");

/** 층마다 n 곳이고 이웃한 층끼리 모두 이어진 그래프 */
const layers = (n: number, depth: number): Graph => {
  const name = (d: number, i: number) => `${d}.${i}`;
  const layer = (d: number) => Array.from({ length: n }, (_, i) => name(d, i));
  return {
    dots: ["s", ...Array.from({ length: depth }, (_, d) => layer(d)).flat()],
    lines: [
      ...layer(0).map((x) => ["s", x] as const),
      ...Array.from({ length: depth - 1 }, (_, d) =>
        layer(d).flatMap((x) => layer(d + 1).map((y) => [x, y] as const)),
      ).flat(),
    ],
  };
};

describe("표시는 줄에 세울 때 (DSA-001)", () => {
  it("CASE-590: 세울 때 표시하면 일곱 번, 꺼낼 때 표시하면 아홉 번 선다", () => {
    expect(IN[IN.length - 1].entered).toBe(7);
    expect(OUT[OUT.length - 1].entered).toBe(9);
    expect(IN.slice(1).map((x) => x.out?.id)).toEqual(
      bfs(MAP, ["A"])
        .slice(1)
        .map((x) => x.out),
    );
    expect(outward.frames[2].state.queue.filter((e) => e.id === "E")).toHaveLength(2);
    expect(outward.frames[3].state).toMatchObject({ wasted: true, out: { id: "E" } });
    expect(outward.frames[4].state.added.map((e) => e.id)).toEqual(["G"]);
    expect(inward.frames.at(-1)?.state.queue).toEqual([]);
    expect(outward.frames.at(-1)?.state.queue).toEqual([]);
  });

  it("둘러보는 차례는 어느 쪽이든 같다", () => {
    const seen = OUT.filter((x) => x.out && !x.wasted).map((x) => x.out?.id);
    expect(seen).toEqual(["A", "B", "C", "D", "E", "F", "G"]);
  });

  it("이웃한 층끼리 모두 이으면, 꺼낼 때 표시하는 쪽은 선의 수만큼 선다", () => {
    const g = layers(8, 4);
    expect(run(g, "s", "in").at(-1)?.entered).toBe(33);
    // 출발점 1 + 첫 층 8 + 층 셋 x 64
    expect(run(g, "s", "out").at(-1)?.entered).toBe(1 + 8 + 3 * 64);
    expect(g.lines).toHaveLength(8 + 3 * 64);
  });

  it("표시가 없으면 겹마다 두 배 이상으로 늘어 여섯째 겹은 219 다", () => {
    expect(FLOOD).toEqual(unmarked(MAP, "A", 6));
    expect(FLOOD).toEqual([1, 2, 6, 13, 36, 80, 219]);
    for (let i = 1; i < FLOOD.length; i++)
      expect(FLOOD[i] / FLOOD[i - 1]).toBeGreaterThanOrEqual(2);
    expect(none.frames.map((f) => f.state.rounds)).toEqual([0, 2, 4, 6]);
  });
});
