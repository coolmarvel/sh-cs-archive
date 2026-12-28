import { describe, expect, it } from "vitest";
import { GIFTS, earns, resultOf, scenarios } from "./frames";
import { CUSTOMERS, ORDERS, and, equal, join, not, or, sameCustomer, type Truth } from "./shop";

describe("CASE-618 조인은 짝짓기", () => {
  it("열두 짝 가운데 셋이 참, 여섯이 거짓, 셋이 모름이다", () => {
    const all = ORDERS.flatMap((o) => CUSTOMERS.map((c) => sameCustomer(o, c)));
    expect(all).toHaveLength(12);
    expect([true, false, null].map((t) => all.filter((x) => x === t).length)).toEqual([3, 6, 3]);
    expect(resultOf("customers")).toEqual(["A1", "B2", "C1"]);
  });

  it("값으로 덤을 붙이면 여덟 짝 가운데 여섯이 남는다", () => {
    expect(ORDERS.length * GIFTS.length).toBe(8);
    expect(resultOf("gifts")).toEqual([
      "A-drink",
      "B-drink",
      "B-cake",
      "C-drink",
      "D-drink",
      "D-cake",
    ]);
    expect(join(ORDERS, GIFTS, earns, "left")).toHaveLength(6);
  });

  it("짝이 없던 줄을 남기면 네 줄, 네 줄, 다섯 줄이다", () => {
    const rows = (keep: "inner" | "left" | "right" | "full") =>
      join(ORDERS, CUSTOMERS, sameCustomer, keep).map(
        (r) => `${r.left?.id ?? "-"}${r.right?.id ?? "-"}`,
      );
    expect(rows("inner")).toEqual(["A1", "B2", "C1"]);
    expect(rows("left")).toEqual(["A1", "B2", "C1", "D-"]);
    expect(rows("right")).toEqual(["A1", "B2", "C1", "-3"]);
    expect(rows("full")).toEqual(["A1", "B2", "C1", "D-", "-3"]);
  });

  it("참, 거짓, 모름의 셈은 모르는 쪽에 참과 거짓을 다 넣어 본 것과 같다", () => {
    const all: Truth[] = [true, false, null];
    const tries = (t: Truth) => (t === null ? [true, false] : [t]);
    const settle = (xs: boolean[]): Truth => (xs.every((x) => x === xs[0]) ? xs[0] : null);
    for (const a of all) {
      expect(not(a)).toBe(settle(tries(a).map((x) => !x)));
      for (const b of all) {
        expect(and(a, b)).toBe(settle(tries(a).flatMap((x) => tries(b).map((y) => x && y))));
        expect(or(a, b)).toBe(settle(tries(a).flatMap((x) => tries(b).map((y) => x || y))));
      }
    }
    expect([equal(1, 1), equal(1, 2), equal(null, 1), equal(null, null)]).toEqual([
      true,
      false,
      null,
      null,
    ]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([6, 5, 4]);
  });
});
