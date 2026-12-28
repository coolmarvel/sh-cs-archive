import { describe, expect, it } from "vitest";
import { customerOf } from "../b-tree-levels/tree";
import { FROM, TO, TOP, rangeWalk, scenarios, topOfTable, topWalk } from "./frames";

describe("CASE-649 범위와 차례", () => {
  it("범위는 한 번 내려간 뒤 잎을 옆으로 읽고, 벗어난 항목에서 멈춘다", () => {
    const steps = rangeWalk(FROM, TO);
    expect(steps.map((s) => s.met.map(customerOf))).toEqual([
      [18, 21],
      [18, 21, 25, 25],
      [18, 21, 25, 25, 28],
    ]);
    expect(steps.map((s) => s.read.length)).toEqual([3, 4, 5]);
    expect(customerOf(steps[2].stop!)).toBe(30);
  });

  it("큰 것부터는 맨 오른쪽 잎에서 왼쪽으로 읽고 다 모으면 멈춘다", () => {
    const steps = topWalk(TOP);
    expect(steps.map((s) => s.met.map(customerOf))).toEqual([
      [40, 36, 34],
      [40, 36, 34, 30],
    ]);
    expect(steps.map((s) => s.read.length)).toEqual([3, 4]);
  });

  it("색인으로 얻은 것과 표를 다 읽고 고른 것이 같다", () => {
    expect(topWalk(TOP).at(-1)!.met).toEqual(topOfTable(TOP));
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([5, 4, 4]);
  });
});
