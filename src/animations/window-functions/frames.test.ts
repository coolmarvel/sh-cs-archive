import { describe, expect, it } from "vitest";
import { ORDERS } from "@/animations/join-pairs-rows/shop";
import { groupBy, sumPrice } from "../group-by-piles/groups";
import { besideTotals, firsts, ranked, running, sameGroup, scenarios } from "./frames";

describe("CASE-635 윈도 함수", () => {
  it("줄의 수는 그대로이고 저마다 같은 손님의 합계가 붙는다", () => {
    expect(besideTotals()).toEqual([9, 7, 9, 6]);
    expect(besideTotals()).toHaveLength(ORDERS.length);
    expect(groupBy(ORDERS, (o) => [o.customer])).toHaveLength(3);
    expect(sameGroup(ORDERS[0]).map((o) => o.id)).toEqual(["A", "C"]);
  });

  it("쌓인 합의 마지막 값은 전체 합계와 같다", () => {
    expect(running()).toEqual([5, 12, 16, 22]);
    expect(running().at(-1)).toBe(sumPrice(ORDERS));
  });

  it("무리마다 1 번을 고르면 가장 비싼 주문이 통째로 나온다", () => {
    expect(ranked().map((g) => g.rows.map((o) => o.id).join(""))).toEqual(["AC", "B", "D"]);
    expect(firsts().map((o) => `${o.id}${o.price}`)).toEqual(["A5", "B7", "D6"]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([5, 5, 4]);
  });
});
