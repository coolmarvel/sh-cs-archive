import { describe, expect, it } from "vitest";
import { COUPONS, couponsOf, lines, scenarios, spentBy, sumOf } from "./frames";

describe("CASE-622 조인하면 합계가 커지는 까닭", () => {
  it("주문만 이으면 세 줄이고 합이 맞는다", () => {
    expect(lines(false)).toHaveLength(3);
    expect([1, 2].map((id) => sumOf(lines(false), id))).toEqual([9, 7]);
    expect([1, 2].map(spentBy)).toEqual([9, 7]);
  });

  it("쿠폰까지 이으면 민지의 줄이 2 x 2 로 늘고 합이 두 배가 된다", () => {
    const rows = lines(true);
    expect(rows.map((r) => `${r.customer.id}${r.order.id}${r.coupon!.id}`)).toEqual([
      "1Ax",
      "1Ay",
      "1Cx",
      "1Cy",
      "2Bz",
    ]);
    expect([1, 2].map((id) => sumOf(rows, id))).toEqual([18, 7]);
    for (const id of [1, 2]) expect(sumOf(rows, id)).toBe(spentBy(id) * couponsOf(id));
  });

  it("쿠폰은 셋이고 1번이 둘, 2번이 하나다", () => {
    expect(COUPONS).toHaveLength(3);
    expect([1, 2, 3].map(couponsOf)).toEqual([2, 1, 0]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([4, 5, 4]);
  });
});
