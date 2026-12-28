import { describe, expect, it } from "vitest";
import { CUSTOMERS, ORDERS } from "@/animations/join-pairs-rows/shop";
import { groupBy } from "../group-by-piles/groups";
import { LINES, byCustomer, kinds, lastName, scenarios, topPrice, topRows } from "./frames";

describe("CASE-630 무리마다 값이 하나여야 한다", () => {
  it("묶은 열은 무리 안에서 하나뿐이고, 주문 이름은 1번 무리에서 둘이다", () => {
    const groups = byCustomer();
    expect(groups.map((g) => kinds(g.rows, (o) => o.customer))).toEqual([1, 1, 1]);
    expect(groups.map((g) => kinds(g.rows, (o) => o.id))).toEqual([2, 1, 1]);
  });

  it("손님 표의 기본 키로 묶으면 이름도 하나로 정해진다", () => {
    expect(new Set(CUSTOMERS.map((c) => c.id)).size).toBe(CUSTOMERS.length);
    expect(LINES.map((l) => `${l.customer.id}${l.order.id}`)).toEqual(["1A", "2B", "1C"]);
    for (const g of groupBy(LINES, (l) => [l.customer.id]))
      expect(kinds(g.rows, (l) => l.customer.ko)).toBe(1);
  });

  it("이름과 값을 따로 max 로 고르면 없는 주문이 나온다", () => {
    const [first] = byCustomer();
    const mixed = { id: lastName(first.rows), price: topPrice(first.rows) };
    expect(mixed).toEqual({ id: "C", price: 5 });
    expect(ORDERS.some((o) => o.id === mixed.id && o.price === mixed.price)).toBe(false);
    expect(byCustomer().map((g) => topRows(g.rows).map((o) => o.id))).toEqual([
      ["A"],
      ["B"],
      ["D"],
    ]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([5, 4, 4]);
  });
});
