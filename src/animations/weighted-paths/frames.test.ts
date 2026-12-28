import { describe, expect, it } from "vitest";
import { ALL, ARRIVE, CHEAPEST, FEWEST, reachedBeads, scenarios } from "./frames";
import {
  TOWN,
  allPaths,
  costs,
  dijkstra,
  pathCost,
  pathTo,
  relax,
  startNotes,
  type Roads,
} from "./roads";

describe("CASE-603 무게 있는 그래프의 길", () => {
  it("A 에서 E 까지의 길은 넷이고, 가장 싼 것은 넷을 건너는 11분이다", () => {
    expect(ALL.map((p) => [p.join(""), pathCost(TOWN, p)])).toEqual([
      ["ABCDE", 17],
      ["ABDE", 12],
      ["ACBDE", 11],
      ["ACDE", 12],
    ]);
    expect(CHEAPEST.join("")).toBe("ACBDE");
  });

  it("너비 우선은 셋을 건너는 12분짜리를 찾는다", () => {
    expect(FEWEST.join("")).toBe("ABDE");
    expect(pathCost(TOWN, FEWEST)).toBe(12);
  });

  it("장면이 견주는 길은 모든 길이다", () => {
    const shown = scenarios("ko")[0]
      .frames.map((f) => f.state.path.join(""))
      .filter(Boolean);
    expect([...shown].sort()).toEqual(ALL.map((p) => p.join("")).sort());
  });

  it("1분씩 번지면 곳마다 가장 싼 값과 같은 때에 닿는다", () => {
    expect(ARRIVE).toEqual({ A: 0, B: 3, C: 1, D: 8, E: 11 });
    for (const id of TOWN.dots)
      expect(ARRIVE[id]).toBe(Math.min(...allPaths(TOWN, "A", id).map((p) => pathCost(TOWN, p))));
    // 1분에 A-B 는 한 칸, 3분에 셋째 칸까지 왔지만 B 에는 못 닿았다
    expect(reachedBeads("A", "B", 4, 1)).toEqual([1]);
    expect(reachedBeads("A", "B", 4, 3)).toEqual([1, 2, 3]);
    expect(reachedBeads("C", "D", 8, 8)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
});

describe("CASE-603 셈의 모형", () => {
  const plain = (seed: number) => {
    let x = seed;
    return () => (x = (x * 48271) % 2147483647) / 2147483647;
  };

  it("다익스트라의 값은 길을 모두 견준 가장 작은 값과 같다 (무작위 200개)", () => {
    const rnd = plain(7);
    const dots = ["A", "B", "C", "D", "E", "F"];
    for (let n = 0; n < 200; n++) {
      const roads = dots.flatMap((a, i) =>
        dots
          .slice(i + 1)
          .flatMap((b) => (rnd() < 0.5 ? [[a, b, Math.floor(rnd() * 9)] as const] : [])),
      );
      const g: Roads = { dots, roads };
      const steps = dijkstra(g, "A");
      const notes = steps[steps.length - 1].notes;
      for (const id of dots) {
        const all = allPaths(g, "A", id).map((p) => pathCost(g, p));
        expect(costs(notes)[id]).toBe(all.length ? Math.min(...all) : undefined);
        if (all.length) expect(pathCost(g, pathTo(notes, id))).toBe(notes[id].cost);
      }
    }
  });

  it("더 싸지 않으면 고치지 않는다", () => {
    const once = relax(startNotes("A"), TOWN, "A", "B");
    expect(once.B).toEqual({ cost: 4, from: "A" });
    expect(relax(once, TOWN, "A", "B")).toBe(once);
    expect(relax(once, TOWN, "D", "E")).toBe(once);
  });
});
