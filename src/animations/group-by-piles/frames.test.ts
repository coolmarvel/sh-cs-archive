import { describe, expect, it } from "vitest";
import { ORDERS, equal } from "@/animations/join-pairs-rows/shop";
import { GUESTS, byBoth, byCustomer, byHow, scenarios } from "./frames";
import { groupBy, sumPrice } from "./groups";

const ids = (groups: { rows: { id: string }[] }[]) =>
  groups.map((g) => g.rows.map((o) => o.id).join(""));

describe("CASE-629 같은 값끼리 무리 짓기", () => {
  it("손님별로 세 무리이고, 모든 주문이 한 무리에만 들어간다", () => {
    const groups = byCustomer(ORDERS.length);
    expect(groups.map((g) => g.key[0])).toEqual([1, 2, null]);
    expect(ids(groups)).toEqual(["AC", "B", "D"]);
    expect(groups.map((g) => [g.rows.length, sumPrice(g.rows)])).toEqual([
      [2, 9],
      [1, 7],
      [1, 6],
    ]);
    expect(groups.flatMap((g) => g.rows).sort((a, b) => a.id.localeCompare(b.id))).toEqual([
      ...ORDERS,
    ]);
  });

  it("NULL 끼리는 견주면 모름인데 묶으면 한 무리다", () => {
    expect(equal(GUESTS[0].customer, GUESTS[1].customer)).toBe(null);
    const groups = groupBy(GUESTS, (o) => [o.customer]);
    expect(ids(groups)).toEqual(["DE"]);
    expect(sumPrice(groups[0].rows)).toBe(8);
  });

  it("받는 방법으로는 둘, 손님까지 더하면 넷이다. 줄 수보다 많아지지 않는다", () => {
    expect(ids(byHow())).toEqual(["AD", "BC"]);
    expect(ids(byBoth())).toEqual(["A", "B", "C", "D"]);
    expect(byBoth().length).toBeLessThanOrEqual(ORDERS.length);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([6, 4, 4]);
  });
});
