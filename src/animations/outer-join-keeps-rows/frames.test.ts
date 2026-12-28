import { describe, expect, it } from "vitest";
import { KEEPS, alone, rowsOf, scenarios } from "./frames";

const text = (rows: ReturnType<typeof rowsOf>) =>
  rows.map((r) => `${r.order ?? "-"}${r.customer ?? "-"}`);

describe("CASE-620 짝이 없는 줄도 남기기", () => {
  it("줄의 수는 3, 4, 4, 5 다", () => {
    expect(KEEPS.map((k) => rowsOf("orders", k).length)).toEqual([3, 4, 4, 5]);
    expect(text(rowsOf("orders", "full"))).toEqual(["A1", "B2", "C1", "D-", "-3"]);
  });

  it("짝이 된 세 줄은 어느 조인에나 있다", () => {
    for (const k of KEEPS)
      expect(text(rowsOf("orders", k).filter((r) => !alone(r)))).toEqual(["A1", "B2", "C1"]);
  });

  it("RIGHT 는 자리를 바꾼 LEFT 와 줄이 같다", () => {
    expect(text(rowsOf("orders", "right")).sort()).toEqual(
      text(rowsOf("customers", "left")).sort(),
    );
  });

  it("짝이 없는 줄만 남기면 서연과 D 다", () => {
    expect(text(rowsOf("customers", "left").filter(alone))).toEqual(["-3"]);
    expect(text(rowsOf("orders", "left").filter(alone))).toEqual(["D-"]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([4, 4, 4]);
  });
});
