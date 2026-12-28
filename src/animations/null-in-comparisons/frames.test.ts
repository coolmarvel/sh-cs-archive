import { describe, expect, it } from "vitest";
import { ORDERS } from "../join-pairs-rows/shop";
import { COMPARES, OPS, TESTS, VALUES, kept, kindOf, scenarios } from "./frames";

describe("CASE-619 NULL 은 무엇과도 같지 않다", () => {
  it("다섯 물음의 답", () => {
    expect(COMPARES.map((c) => c.answer)).toEqual([true, false, null, null, true]);
  });

  it("1번인 것과 아닌 것을 합쳐도 번호가 빈 주문은 빠진다", () => {
    expect(kept("is1")).toEqual(["A", "C"]);
    expect(kept("not1")).toEqual(["B"]);
    expect(kept("isNull")).toEqual(["D"]);
    expect(kept("distinct1")).toEqual(["B", "D"]);
    expect(ORDERS.map((o) => TESTS.not1.ask(o))).toEqual([false, true, false, null]);
  });

  it("AND 와 OR 의 아홉 칸", () => {
    const table = (op: keyof typeof OPS) => VALUES.map((a) => VALUES.map((b) => OPS[op](a, b)));
    expect(table("AND")).toEqual([
      [true, false, null],
      [false, false, false],
      [null, false, null],
    ]);
    expect(table("OR")).toEqual([
      [true, true, true],
      [true, false, null],
      [true, null, null],
    ]);
    const count = (op: keyof typeof OPS, kind: string) =>
      VALUES.flatMap((a) => VALUES.map((b) => kindOf(op, a, b))).filter((k) => k === kind).length;
    expect(["known", "decided", "open"].map((k) => count("AND", k))).toEqual([4, 2, 3]);
    expect(["known", "decided", "open"].map((k) => count("OR", k))).toEqual([4, 2, 3]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([5, 6, 5]);
  });
});
