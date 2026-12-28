import { describe, expect, it } from "vitest";
import { ORDERS } from "@/animations/join-pairs-rows/shop";
import { GROUPS, IN_ORDER, TIMES, faster, hashAfter, scenarios, sortAfter } from "./frames";

const byNumber = (a: { customer: number | null }, b: { customer: number | null }) =>
  (a.customer ?? 99) - (b.customer ?? 99);

describe("CASE-634 묶는 두 방법", () => {
  it("해시: 표의 줄은 무리의 수만큼이고, 처음 보는 번호일 때만 는다", () => {
    expect([0, 1, 2, 3, 4].map((n) => hashAfter(n).totals.length)).toEqual([0, 1, 2, 2, 3]);
    expect([1, 2, 3, 4].map((n) => hashAfter(n).fresh)).toEqual([true, true, false, true]);
    expect(hashAfter(3).totals[0]).toEqual({ customer: 1, sum: 9 });
  });

  it("정렬: 빈칸은 맨 뒤, 번호가 바뀔 때마다 하나씩 내보낸다", () => {
    expect(IN_ORDER.map((o) => o.id).join("")).toBe("ACBD");
    expect([0, 1, 2, 3, 4, 5].map((n) => sortAfter(n).out.length)).toEqual([0, 0, 0, 1, 2, 3]);
    expect(sortAfter(2).holding).toEqual({ customer: 1, sum: 9 });
    expect(sortAfter(5).holding).toBeNull();
  });

  it("두 방법의 답은 같다", () => {
    const hash = [...hashAfter(ORDERS.length).totals].sort(byNumber);
    expect(sortAfter(5).out).toEqual(hash);
    expect(hash.map((t) => t.sum)).toEqual([9, 7, 6]);
  });

  it("무리가 적으면 해시, 줄마다 다른 무리면 정렬이 빨랐다", () => {
    expect(GROUPS.map(faster)).toEqual(["hash", "hash", "sort"]);
    expect(TIMES[10].sort / TIMES[10].hash).toBeGreaterThan(2);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([6, 7, 4]);
  });
});
