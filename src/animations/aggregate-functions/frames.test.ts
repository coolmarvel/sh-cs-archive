import { describe, expect, it } from "vitest";
import { ORDERS } from "@/animations/join-pairs-rows/shop";
import { TOO_HIGH, prices, ratings, scenarios, take } from "./frames";

describe("CASE-628 여러 줄에서 값 하나", () => {
  it("한 줄씩 읽으며 셋만 고쳐도 모두 모아 셈한 것과 같다", () => {
    for (let n = 1; n <= ORDERS.length; n++) {
      const all = prices(n);
      expect(take(all)).toEqual({
        count: n,
        sum: all.reduce((a, b) => a + b, 0),
        max: Math.max(...all),
      });
    }
    expect(take(prices())).toEqual({ count: 4, sum: 22, max: 7 });
    expect(22 / 4).toBe(5.5);
  });

  it("빈칸은 세지도 더하지도 않는다. 줄 수로 나누면 다른 답이 나온다", () => {
    const t = take(ratings());
    expect(t).toEqual({ count: 3, sum: 12, max: 5 });
    expect(t.sum! / t.count).toBe(4);
    expect(t.sum! / ORDERS.length).toBe(3);
  });

  it("한 줄도 없으면 줄 수만 0 이고 나머지는 NULL 이다", () => {
    expect(prices().every((p) => p <= TOO_HIGH)).toBe(true);
    expect(take([])).toEqual({ count: 0, sum: null, max: null });
    expect(take([null, null])).toEqual({ count: 0, sum: null, max: null });
  });

  it("평균의 평균은 전체의 평균이 아니다", () => {
    const of = (id: number | null) =>
      take(ORDERS.filter((o) => o.customer === id).map((o) => o.price));
    const averages = [1, 2, null].map((id) => of(id).sum! / of(id).count);
    expect(averages).toEqual([4.5, 7, 6]);
    expect(averages.reduce((a, b) => a + b, 0) / 3).toBeCloseTo(5.83, 2);
    expect(take(prices()).sum! / take(prices()).count).toBe(5.5);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([6, 4, 4]);
  });
});
