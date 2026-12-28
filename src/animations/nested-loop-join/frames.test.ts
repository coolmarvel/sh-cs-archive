import { describe as group, expect, it } from "vitest";
import { CUSTOMERS, ORDERS, join, sameCustomer } from "../join-pairs-rows/shop";
import { describe, outerRows, rowsUpTo, scenarios, workUpTo } from "./frames";

const states = (i: number) => scenarios("ko")[i].frames.map((f) => describe(f.state));

group("중첩 루프 조인 (DB-010)", () => {
  it("모두 훑으면 두 표의 줄 수를 곱한 만큼 견준다", () => {
    expect(workUpTo(ORDERS.length, "scan")).toBe(ORDERS.length * CUSTOMERS.length);
    expect(states(0)).toEqual([
      "scan | at - | work 0 | rows -",
      "scan | at A | work 3 | rows A1",
      "scan | at B | work 6 | rows A1 B2",
      "scan | at C | work 9 | rows A1 B2 C1",
      "scan | at D | work 12 | rows A1 B2 C1",
      "scan | at - | work 12 | rows A1 B2 C1 | done",
    ]);
  });

  it("색인으로 찾으면 번호가 있는 주문마다 한 번이다", () => {
    expect(states(1).at(-1)).toBe("index | at - | work 3 | rows A1 B2 C1 | done");
    expect(states(1)[4]).toBe("index | at D | work 3 | rows A1 B2 C1");
  });

  it("나온 줄은 뜻 그대로 한 조인과 같다", () => {
    const meaning = join(ORDERS, CUSTOMERS, sameCustomer).map((r) => `${r.left!.id}${r.right!.id}`);
    expect(rowsUpTo(ORDERS.length)).toEqual(meaning);
  });

  it("바깥에 둔 표의 줄 수가 찾는 횟수다", () => {
    expect([outerRows("orders", false), outerRows("customers", false)]).toEqual([1, 3]);
    expect([outerRows("orders", true), outerRows("customers", true)]).toEqual([10, 100_000]);
    expect(states(2).at(-1)).toBe("sides 2 | orders outside 10 | customers outside 100000");
  });
});
