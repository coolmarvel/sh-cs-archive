import { describe, expect, it } from "vitest";
import {
  CELLS,
  MS,
  describe as say,
  orphans,
  scenarios,
  type LinkState,
  type SearchState,
} from "./frames";

const all = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const [wrong, gone] = all.slice(0, 2) as LinkState[][];
const search = all[2] as SearchState[];
const left = (s: LinkState) => ({
  customers: s.customers.filter((c) => !s.goneCustomers.includes(c.id)),
  orders: s.orders.filter((o) => !s.goneOrders.includes(o.no)),
});

describe("외래 키 장면", () => {
  it("어긋난 줄이 있으면 외래 키를 걸 수 없고, 바로잡으면 걸린다", () => {
    expect(wrong.map((s) => orphans(s.orders, s.customers))).toEqual([[], [4], [4], [], [5]]);
    expect(wrong.map((s) => s.rule)).toEqual(["none", "none", "refused", "plain", "plain"]);
    expect(wrong[4].refused).toEqual({ order: 5 });
  });

  it("지운 뒤에는 어느 방법이든 갈 곳 없는 주문이 없다", () => {
    for (const s of [gone[2], gone[4]]) {
      const { customers, orders } = left(s);
      expect(customers.map((c) => c.id)).toEqual([2]);
      expect(orphans(orders, customers)).toEqual([]);
    }
    expect(left(gone[2]).orders.map((o) => o.no)).toEqual([2]);
    expect(left(gone[4]).orders.map((o) => [o.no, o.to])).toEqual([
      [1, null],
      [2, 2],
      [3, null],
    ]);
    // 거절됐을 때는 아무것도 바뀌지 않는다
    expect(left(gone[1])).toEqual(left(gone[0]));
  });

  it("색인이 없으면 다 읽고, 있으면 표를 읽지 않는다", () => {
    expect(search.map((s) => s.read)).toEqual([0, CELLS, CELLS, 0, 0]);
    expect(search.map((s) => s.index)).toEqual([false, false, false, true, true]);
    expect(MS.scan / MS.index).toBeGreaterThan(100);
  });

  it("말로 옮긴 상태", () => {
    expect(say(gone[4])).toBe(
      "손님 표 1 민지(지움), 2 준호 / 주문 표 1 빈칸, 2 2, 3 빈칸 / 바뀐 주문 1, 3 / 비워 두기",
    );
  });
});
