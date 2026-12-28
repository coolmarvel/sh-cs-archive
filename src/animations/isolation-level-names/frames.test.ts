import { describe, expect, it } from "vitest";
import { BEYOND, MINIMUM, MISSING, POSTGRES, STANDARD, scenarios } from "./frames";

describe("CASE-645 격리 수준의 이름", () => {
  it("PostgreSQL 은 표준이 시킨 것을 모두 막고, 두 수준에서는 더 막는다", () => {
    for (const level of ["RU", "RC", "RR", "S"] as const)
      for (const p of MINIMUM[level]) expect(POSTGRES[level]).toContain(p);
    expect(POSTGRES.RU).toEqual(POSTGRES.RC);
    expect(POSTGRES.RR).toEqual(MINIMUM.S);
  });

  it("위로 갈수록 막는 것이 줄지 않고, 막는 현상은 왼쪽부터 차 있다", () => {
    for (const [table, columns] of [
      [Object.values(MINIMUM), STANDARD],
      [Object.values(POSTGRES), STANDARD],
      [Object.values(BEYOND), MISSING],
    ] as const) {
      const sizes = table.map((stops) => stops.length);
      expect(sizes).toEqual([...sizes].sort((a, b) => a - b));
      for (const stops of table) expect(stops).toEqual(columns.slice(0, stops.length));
    }
  });

  it("이름이 같은 REPEATABLE READ 가 다르다", () => {
    expect(BEYOND.MY_RR).toEqual([]);
    expect(BEYOND.PG_RR).toEqual(["lost"]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([5, 5, 5]);
  });
});
