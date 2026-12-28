import { describe, expect, it } from "vitest";
import {
  BOTH,
  DAY_ONLY,
  ENTRIES,
  LEAVES,
  fits,
  hits,
  leavesRead,
  looked,
  scenarios,
  sorted,
  span,
} from "./frames";

const text = (order: "customer" | "day") =>
  sorted(order).map((i) => `${ENTRIES[i].customer}/${ENTRIES[i].day}`);
const last = (n: number) => scenarios("ko")[n].frames.at(-1)!.state;

describe("CASE-651 여러 열의 색인", () => {
  it("앞의 열로 먼저, 같으면 뒤의 열로 줄을 세운다", () => {
    expect(LEAVES).toBe(4);
    expect(text("customer")).toEqual([
      "7/2",
      "7/5",
      "7/9",
      "18/5",
      "25/2",
      "25/5",
      "25/7",
      "25/8",
      "34/5",
      "34/6",
      "34/8",
      "34/9",
    ]);
    expect(text("day")).toEqual([
      "7/2",
      "25/2",
      "7/5",
      "18/5",
      "25/5",
      "34/5",
      "34/6",
      "25/7",
      "25/8",
      "34/8",
      "7/9",
      "34/9",
    ]);
  });

  it("손님이 앞이면 답이 나란히 있다", () => {
    expect(hits(last(0)).map((i) => ENTRIES[i].day)).toEqual([5, 7]);
    expect(looked(last(0))).toBe(3);
    expect(leavesRead(last(0))).toEqual([1, 2]);
  });

  it("날짜만 물으면 모든 잎을 읽는다", () => {
    expect(hits(last(1)).map((i) => ENTRIES[i].customer)).toEqual([7, 18, 25, 34]);
    expect(leavesRead(last(1))).toHaveLength(LEAVES);
    expect(ENTRIES.filter((e) => fits(e, DAY_ONLY))).toHaveLength(4);
  });

  it("날짜가 앞이면 같은 답을 얻으려고 더 많이 본다", () => {
    expect(hits(last(2)).map((i) => ENTRIES[i].day)).toEqual([5, 7]);
    expect(looked(last(2))).toBe(7);
    expect(span("day", BOTH)).toEqual({ start: 2, stop: 8 });
  });

  it("멈춘 항목은 앞에서 읽던 잎 안에 있다", () => {
    for (const s of [last(0), last(2)]) expect(s.stop! % 3).not.toBe(0);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([5, 6, 6]);
  });
});
