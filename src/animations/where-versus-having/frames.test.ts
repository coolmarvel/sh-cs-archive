import { describe, expect, it } from "vitest";
import { ORDERS } from "@/animations/join-pairs-rows/shop";
import { groupBy } from "../group-by-piles/groups";
import { LEAST_COUNT, passes, run, scenarios } from "./frames";

const show = (groups: ReturnType<typeof run>["kept"]) =>
  groups.map((g) => `${g.key[0]}:${g.rows.map((o) => o.id).join("")}`);

describe("CASE-631 WHERE 와 HAVING", () => {
  it("WHERE 는 줄을, HAVING 은 무리를 거른다", () => {
    expect(show(run(true, false).kept)).toEqual(["1:A", "2:B", "null:D"]);
    expect(show(run(false, true).kept)).toEqual(["1:AC"]);
    expect(show(run(true, true).kept)).toEqual([]);
  });

  it("차례를 바꾸면 답이 달라진다: 무리를 먼저 거르고 줄을 거르면 A 가 남는다", () => {
    const first = groupBy(ORDERS, (o) => [o.customer]).filter((g) => g.rows.length >= LEAST_COUNT);
    expect(first.flatMap((g) => g.rows.filter(passes)).map((o) => o.id)).toEqual(["A"]);
  });

  it("묶은 열만 보는 조건은 어느 쪽에 두어도 답이 같다", () => {
    const where = groupBy(
      ORDERS.filter((o) => o.customer === 1),
      (o) => [o.customer],
    );
    const having = groupBy(ORDERS, (o) => [o.customer]).filter((g) => g.key[0] === 1);
    expect(having).toEqual(where);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([4, 4, 4]);
  });
});
