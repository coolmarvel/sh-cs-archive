import { describe, expect, it } from "vitest";
import {
  customerOf,
  heightOf,
  indexAfter,
  isOver,
  leavesOf,
  levelsOf,
} from "../b-tree-levels/tree";
import { DEEP, EASY, FULL, changedPages, newPages, scenarios, stagesOf } from "./frames";

const leaves = (order: number, stage: number) =>
  leavesOf(stagesOf(order)[stage]).map((l) => l.orders.map(customerOf));

describe("CASE-650 페이지 나누기", () => {
  it("자리가 있으면 잎 하나만 고친다", () => {
    const [before, after] = stagesOf(EASY);
    expect(leaves(EASY, 0).at(-1)).toEqual([34, 40]);
    expect(leaves(EASY, 1).at(-1)).toEqual([34, 36, 40]);
    expect(changedPages(before, after)).toHaveLength(1);
    expect(newPages(before, after)).toEqual([]);
  });

  it("꽉 찬 잎은 둘로 나뉘고, 고치거나 새로 쓴 페이지는 셋이다", () => {
    const stages = stagesOf(FULL);
    expect(leaves(FULL, 0)).toEqual([
      [3, 7],
      [12, 18],
      [25, 34, 40],
    ]);
    expect(leaves(FULL, 1)[2]).toEqual([25, 30, 34, 40]);
    expect(leaves(FULL, 2)).toEqual([
      [3, 7],
      [12, 18],
      [25, 30],
      [34, 40],
    ]);
    expect(changedPages(stages[0], stages[2])).toHaveLength(3);
    expect(newPages(stages[0], stages[2])).toHaveLength(1);
    expect(heightOf(stages[2])).toBe(2);
  });

  it("맨 위까지 차 있으면 층이 하나 늘고, 쓴 페이지는 다섯이다", () => {
    const stages = stagesOf(DEEP);
    expect(stages.map(heightOf)).toEqual([2, 2, 2, 3]);
    expect(stages.map((t) => levelsOf(t).flat().filter(isOver).length)).toEqual([0, 1, 1, 0]);
    expect(changedPages(stages[0], stages[3])).toHaveLength(5);
    expect(newPages(stages[0], stages[3])).toHaveLength(3);
    expect(stages[3]).toEqual(indexAfter(DEEP));
  });

  it("위에 칸을 적기 전에는 두 페이지, 적은 뒤에는 세 페이지를 썼다", () => {
    const wrote = scenarios("ko")[1].frames.map((f) => f.state.wrote.length);
    expect(wrote.slice(3)).toEqual([2, 3]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([4, 5, 5]);
  });
});
