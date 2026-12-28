import { describe as group, expect, it } from "vitest";
import { CUSTOMERS, ORDERS, join, sameCustomer } from "../join-pairs-rows/shop";
import { ASKS, MANY, ROOM, build, describe, outRows, pieceOf, probe, scenarios } from "./frames";

const last = (i: number) => scenarios("ko")[i].frames.at(-1)!.state;
const states = (i: number) => scenarios("ko")[i].frames.map((f) => describe(f.state));
const short = (rows: { left?: { id: unknown } | null; right?: { id: unknown } | null }[]) =>
  rows.map((r) => `${r.left?.id ?? "-"}${r.right?.id ?? "-"}`);

group("해시 조인 (DB-010)", () => {
  it("주문마다 제 칸 하나만 보고, 번호가 없으면 보지 않는다", () => {
    const slots = build(CUSTOMERS);
    expect(slots.map((s) => s.map((c) => c.id))).toEqual([[], [1], [2], [3]]);
    expect(ORDERS.map((o) => probe(o, slots).slot)).toEqual([1, 2, 1, null]);
  });

  it("나온 줄은 뜻 그대로 한 조인과 같다", () => {
    for (const [i, keep] of [
      [0, "inner"],
      [1, "full"],
    ] as const) {
      const s = last(i);
      if (s.view !== "table") throw new Error("table");
      const got = outRows(s).map((r) => `${r.order?.id ?? "-"}${r.customer?.id ?? "-"}`);
      expect(got).toEqual(short(join(ORDERS, CUSTOMERS, sameCustomer, keep)));
    }
  });

  it("짝이 없는 주문은 바로, 짝이 없던 손님은 맨 끝에 나온다", () => {
    expect(states(1)).toEqual([
      "full | built | at - | seen 0 | marked - | rows -",
      "full | built | at A | seen 1 | marked 1 | rows A1",
      "full | built | at B | seen 2 | marked 1 2 | rows A1 B2",
      "full | built | at C | seen 3 | marked 1 2 | rows A1 B2 C1",
      "full | built | at D | seen 4 | marked 1 2 | rows A1 B2 C1 D-",
      "full | built | at - | seen 4 | marked 1 2 | rows A1 B2 C1 D- -3",
    ]);
  });

  it("조각은 메모리에 들어가고, 주문은 제 손님과 같은 조각에 있다", () => {
    for (const p of [0, 1] as const)
      expect(MANY.filter((id) => pieceOf(id) === p).length).toBeLessThanOrEqual(ROOM);
    expect(ASKS.every((id) => MANY.includes(id))).toBe(true);
    expect(ASKS.map(pieceOf)).toEqual([0, 1, 0, 1]);
  });
});
