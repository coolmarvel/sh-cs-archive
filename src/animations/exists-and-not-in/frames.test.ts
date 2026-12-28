import { describe, expect, it } from "vitest";
import { CUSTOMERS } from "../join-pairs-rows/shop";
import { listOf, lookFor, notIn, scenarios, stays } from "./frames";

describe("CASE-623 있는지만 묻기", () => {
  it("EXISTS 는 첫 참에서 멈추고 손님을 한 번만 남긴다", () => {
    expect(CUSTOMERS.map((c) => lookFor(c).answers)).toEqual([
      [true],
      [false, true],
      [false, false, false, null],
    ]);
    expect(CUSTOMERS.filter((c) => stays("some", c)).map((c) => c.id)).toEqual([1, 2]);
    expect(CUSTOMERS.filter((c) => stays("none", c)).map((c) => c.id)).toEqual([3]);
  });

  it("NOT IN 은 목록에 NULL 이 있으면 참이 될 수 없다", () => {
    expect(listOf(true)).toEqual([1, 2, 1, null]);
    expect(CUSTOMERS.map((c) => notIn(c.id, listOf(true)))).toEqual([false, false, null]);
    expect(CUSTOMERS.map((c) => notIn(c.id, listOf(false)))).toEqual([false, false, true]);
    // 목록이 비면 견줄 것이 없어 참
    expect(notIn(3, [])).toBe(true);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([5, 5, 5]);
  });
});
