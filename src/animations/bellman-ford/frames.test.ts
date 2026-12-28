import { describe, expect, it } from "vitest";
import { allPaths, costs, pathCost } from "../weighted-paths/roads";
import { CHAIN, LATE, LOOP, changes, laps, scenarios } from "./frames";

describe("CASE-608 벨만-포드", () => {
  it("뒤쪽 길부터 보면 한 바퀴에 한 곳씩 나아가 네 바퀴가 든다", () => {
    const runs = laps("chain", 5);
    expect(runs.map(changes)).toEqual([0, 1, 1, 1, 1, 0]);
    expect(runs[1].seen).toEqual(["skip", "skip", "skip", 2]);
    expect(runs[2].seen).toEqual(["skip", "skip", 5, "same"]);
    expect(costs(runs[5].notes)).toEqual({ A: 0, B: 2, C: 5, D: 4, E: 8 });
    expect(allPaths(CHAIN, "A", "E")).toEqual([["A", "B", "C", "D", "E"]]);
  });

  it("음수가 있어도 가장 싼 값에 이른다", () => {
    const runs = laps("slope", 3);
    expect(runs.map(changes)).toEqual([0, 4, 1, 0]);
    const best = Object.fromEntries(
      LATE.dots.map((id) => [
        id,
        id === "A" ? 0 : Math.min(...allPaths(LATE, "A", id).map((p) => pathCost(LATE, p))),
      ]),
    );
    expect(costs(runs[3].notes)).toEqual(best);
    expect(best).toEqual({ A: 0, B: 1, C: 4, D: 2 });
  });

  it("고리가 음수면 넷째 바퀴에도 셋 다 1 씩 줄어든다", () => {
    const runs = laps("loop", 8);
    expect(pathCost(LOOP, ["B", "C", "D", "B"])).toBe(-1);
    expect(costs(runs[1].notes)).toEqual({ A: 0, B: 1, C: 3, D: 5 });
    for (let i = 2; i <= 8; i++) {
      const [was, now] = [costs(runs[i - 1].notes), costs(runs[i].notes)];
      for (const id of ["B", "C", "D"]) expect(now[id]).toBe(was[id] - 1);
    }
  });

  it("둘째 시나리오의 첫 바퀴는 두 단계로 나눠 보인다", () => {
    const [, half, full] = scenarios("ko")[1].frames.map((f) => f.state);
    expect(half.seen).toEqual([2, 3]);
    expect(full.seen).toEqual([2, 3, 4, 1]);
    expect(full.since).toBe(2);
  });
});
