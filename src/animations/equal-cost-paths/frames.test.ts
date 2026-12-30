import { describe as group, expect, it } from "vitest";
import {
  flowKey,
  movers,
  pathOf,
  scenarios,
  tally,
  type ForkState,
  type RegionState,
} from "./frames";
import { regions, roadFor } from "./key";

const [one, what, drop] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("비용이 같은 길 둘에 나눠 보내기", () => {
  it("구간은 겹치거나 빠지지 않고, 값은 제 구간의 길을 고른다", () => {
    expect(regions(["A", "B"]).map((r) => [r.from, r.to])).toEqual([
      [0, 49],
      [50, 99],
    ]);
    expect(regions(["A", "B", "C"]).map((r) => [r.from, r.to])).toEqual([
      [0, 33],
      [34, 66],
      [67, 99],
    ]);
    for (const roads of [
      ["A", "B"],
      ["A", "B", "C"],
    ])
      for (const { road, from, to } of regions(roads))
        for (let k = from; k <= to; k++) expect(roadFor(k, roads)).toBe(road);
  });

  it("같은 연결은 늘 같은 길로 간다", () => {
    const s = one[4] as ForkState;
    expect([pathOf(s, 40001), pathOf(s, 40002)]).toEqual(["A", "B"]);
    const { A, B } = tally(200, ["A", "B"]);
    expect(A + B).toBe(200);
    expect(Math.abs(A - B)).toBeLessThan(20);
  });

  it("주소만 넣으면 한 PC 의 연결이 모두 한 길로 몰린다", () => {
    const roads = (s: ForkState) => s.flows.map((p) => pathOf(s, p)).join("");
    expect(new Set((what[1] as ForkState).flows.map((p) => flowKey(p, false))).size).toBe(1);
    expect(roads(what[1] as ForkState)).toBe("AAAAAA");
    expect(roads(what[2] as ForkState)).toBe("ABBBAA");
  });

  it("가운데 길이 빠지면 그 길의 연결만, 끝의 길이 빠지면 이웃의 연결까지 옮겨 간다", () => {
    const moved = drop.map((s) => movers(s as RegionState).length);
    expect(moved).toEqual([0, 0, 4, 4, 5, 0]);
    const last = drop[4] as RegionState;
    const fromB = movers(last).filter((k) => roadFor(k, last.before) === "B");
    expect(fromB.length).toBe(2);
  });
});
