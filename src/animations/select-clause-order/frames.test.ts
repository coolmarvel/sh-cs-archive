import { describe, expect, it } from "vitest";
import { ORDERS } from "@/animations/join-pairs-rows/shop";
import { FIVE, LEAST, RUN, WRITTEN, after, byPrice, scenarios } from "./frames";

describe("CASE-632 절이 도는 차례", () => {
  it("적는 차례와 일하는 차례는 같은 절이고 SELECT 의 자리만 다르다", () => {
    expect([...RUN].sort()).toEqual([...WRITTEN].sort());
    expect(RUN.filter((c) => c !== "SELECT")).toEqual(WRITTEN.filter((c) => c !== "SELECT"));
    expect(WRITTEN.indexOf("SELECT")).toBe(0);
    expect(RUN.indexOf("SELECT")).toBe(4);
  });

  it("절마다 남는 것", () => {
    expect(after(0).rows).toBeNull();
    expect(after(1).rows?.map((o) => o.id)).toEqual(["A", "B", "C", "D", "E"]);
    expect(after(2).dropped).toEqual(["D"]);
    expect(after(3).totals).toEqual([
      { customer: 1, ids: ["A", "C"], sum: 9 },
      { customer: 2, ids: ["B"], sum: 7 },
      { customer: 3, ids: ["E"], sum: 10 },
    ]);
    expect(after(4).dropped).toEqual(["2"]);
    expect(after(5).totals?.map((t) => t.customer)).toEqual([1, 3]);
    expect(after(6).totals?.map((t) => t.customer)).toEqual([3, 1]);
    expect(after(7).dropped).toEqual(["1"]);
    expect(LEAST).toBe(8);
    expect(FIVE).toHaveLength(5);
  });

  it("LIMIT 을 먼저 하면 가장 비싼 둘이 아니다", () => {
    expect(
      byPrice()
        .slice(0, 2)
        .map((o) => o.id),
    ).toEqual(["B", "D"]);
    const cutFirst = ORDERS.slice(0, 2).sort((a, b) => b.price - a.price);
    expect(cutFirst.map((o) => o.id)).toEqual(["B", "A"]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([8, 4, 4]);
  });
});
