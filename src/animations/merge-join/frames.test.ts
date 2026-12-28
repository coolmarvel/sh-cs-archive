import { describe as group, expect, it } from "vitest";
import { equal, join } from "../join-pairs-rows/shop";
import {
  COUPONS,
  CUSTOMER_ITEMS,
  SORTED_ORDERS,
  SORTING,
  TIMES,
  describe,
  mergeJoin,
  scenarios,
  type Item,
} from "./frames";

const names = (left: readonly Item[], right: readonly Item[]) =>
  mergeJoin(left, right)
    .at(-1)!
    .rows.map(([l, r]) => `${left[l].id}${right[r].id}`);
const meaning = (left: readonly Item[], right: readonly Item[]) =>
  join(left, right, (a, b) => equal(a.key, b.key)).map((p) => `${p.left!.id}${p.right!.id}`);

group("병합 조인 (DB-010)", () => {
  it("나온 줄은 뜻 그대로 한 조인과 같다", () => {
    expect(names(SORTED_ORDERS, CUSTOMER_ITEMS)).toEqual(["A1", "C1", "B2"]);
    for (const right of [CUSTOMER_ITEMS, COUPONS])
      expect(names(SORTED_ORDERS, right)).toEqual(meaning(SORTED_ORDERS, right));
  });

  it("정렬된 아무 두 줄이나 이어도 뜻과 같다", () => {
    let seed = 7;
    const next = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
    for (let t = 0; t < 300; t += 1) {
      const make = (tag: string): Item[] =>
        Array.from({ length: next(7) }, (_, i) => ({ id: `${tag}${i}`, key: next(6) || null }))
          .sort((a, b) => (a.key ?? 99) - (b.key ?? 99))
          .map((x, i) => ({ ...x, id: `${tag}${i}` }));
      const a = make("a");
      const b = make("b");
      if (!a.length || !b.length) continue;
      expect(names(a, b)).toEqual(meaning(a, b));
    }
  });

  it("왼쪽은 앞으로만 가고, 오른쪽은 같은 값이 이어질 때만 되돌아간다", () => {
    const places = mergeJoin(SORTED_ORDERS, COUPONS);
    const back = places.filter((p, i) => i > 0 && p.right < places[i - 1].right);
    expect(back.map((p) => [p.left, p.right, p.mark])).toEqual([[1, 0, 0]]);
    expect(places.every((p, i) => i === 0 || p.left >= places[i - 1].left)).toBe(true);
    const single = mergeJoin(SORTED_ORDERS, CUSTOMER_ITEMS);
    expect(single.every((p, i) => i === 0 || p.right >= single[i - 1].right)).toBe(true);
  });

  it("단계의 자리", () => {
    expect(
      scenarios("ko")[0]
        .frames.map((f) => describe(f.state))
        .at(-1),
    ).toBe("customers | at D 2 | rows A1 C1 B2 | over");
    expect(scenarios("ko")[1].frames.map((f) => describe(f.state))).toEqual([
      "coupons | at A x | rows -",
      "coupons | at A y | mark x | rows Ax Ay",
      "coupons | at C x | rows Ax Ay",
      "coupons | at C y | mark x | rows Ax Ay Cx Cy",
      "coupons | at B z | rows Ax Ay Cx Cy Bz",
      "coupons | at D z | rows Ax Ay Cx Cy Bz | over",
    ]);
  });

  it("차례대로면 병합이, 뒤섞였으면 해시가 빨랐다", () => {
    expect(TIMES.inOrder.merge).toBeLessThan(TIMES.inOrder.hash);
    expect(TIMES.mixed.merge).toBeGreaterThan(TIMES.mixed.hash);
    // "그 3분의 2가 정렬" 이고, 정렬을 빼면 차례대로 읽힐 때와 비슷하다
    expect(SORTING / TIMES.mixed.merge).toBeCloseTo(2 / 3, 1);
    expect(TIMES.mixed.merge - SORTING).toBeLessThan(TIMES.inOrder.merge);
  });
});
