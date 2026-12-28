import { describe, expect, it } from "vitest";
import { ORDERS } from "@/animations/join-pairs-rows/shop";
import {
  byName,
  countAll,
  countDistinct,
  countOf,
  joined,
  numbers,
  oneIf,
  scenarios,
} from "./frames";

describe("CASE-633 count 가 세는 것", () => {
  it("줄, 빈칸이 아닌 값, 서로 다른 값", () => {
    expect(countAll(ORDERS)).toBe(4);
    expect(countOf(numbers())).toBe(3);
    expect(countDistinct(numbers())).toBe(2);
  });

  it("거짓은 빈칸이 아니라 값이라 세어진다", () => {
    expect(countOf(ORDERS.map((o) => o.delivery))).toBe(4);
    expect(oneIf()).toEqual([1, null, null, 1]);
    expect(countOf(oneIf())).toBe(2);
  });

  it("짝이 없는 손님은 줄이 하나, 주문이 0건이다", () => {
    expect(joined()).toHaveLength(4);
    const sue = byName()[2];
    expect(sue.rows[0].left?.id).toBe(3);
    expect(countAll(sue.rows)).toBe(1);
    expect(countOf(sue.rows.map((r) => r.right))).toBe(0);
    expect(byName().map((g) => countOf(g.rows.map((r) => r.right)))).toEqual([2, 1, 0]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([4, 5, 4]);
  });
});
