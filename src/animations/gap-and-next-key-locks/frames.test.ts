import { describe, expect, it } from "vitest";
import { HOURS, gapOf, isBlocked, locksFor, scenarios, type Try } from "./frames";

const inserts = (from: number, to: number, hours: readonly number[]) => {
  const locks = locksFor({ from, to }, true);
  return hours.filter((hour) => isBlocked({ who: "T2", do: "insert", hour }, locks));
};
const states = (n: number) => scenarios("ko")[n].frames.map((f) => f.state);

// 막힌 시각은 MySQL 8.4.13 에서 REPEATABLE READ 로 직접 확인한 것과 같다
describe("CASE-662 틈 잠금과 다음 키 잠금", () => {
  it("없는 10시를 잠그면 9시와 10시 넣기가 막히고 11시부터는 된다", () => {
    expect(locksFor({ from: 10, to: 10 }, true)).toEqual({ rows: [], gaps: [1] });
    expect(inserts(10, 10, [8, 9, 10, 11, 12, 20])).toEqual([9, 10]);
  });

  it("11시 줄을 잠그면 양옆의 틈까지 잠긴다", () => {
    expect(locksFor({ from: 11, to: 11 }, true)).toEqual({ rows: [11], gaps: [1, 2] });
    expect(inserts(11, 11, [8, 9, 12, 13, 14, 20])).toEqual([9, 12, 13]);
  });

  it("범위를 잠그면 지나서 처음 만난 14시 줄까지 잠긴다", () => {
    expect(locksFor({ from: 10, to: 12 }, true)).toEqual({ rows: [11, 14], gaps: [1, 2] });
    expect(inserts(10, 12, [8, 10, 13, 14, 15])).toEqual([10, 13]);
  });

  it("끝 너머를 잠그면 14시 뒤로는 아무것도 넣지 못한다", () => {
    expect(inserts(20, 20, [13, 14, 15, 30])).toEqual([14, 15, 30]);
  });

  it("색인이 없으면 줄과 틈을 모두 잠근다", () => {
    const locks = locksFor({ from: 11, to: 11 }, false);
    expect(locks).toEqual({ rows: [...HOURS], gaps: [0, 1, 2, 3] });
    const blocked = (t: Omit<Try, "who">) => isBlocked({ who: "T2", ...t }, locks, false);
    expect(blocked({ do: "update", hour: 9 })).toBe(true);
    expect(blocked({ do: "insert", hour: 20 })).toBe(true);
    expect(blocked({ do: "read", hour: 0 })).toBe(false);
  });

  it("새 예약은 표에서는 맨 끝에 들어간다", () => {
    expect([8, 12, 20].map((h) => gapOf(h, false))).toEqual([3, 3, 3]);
  });

  it("T1 이 끝나거나 색인이 있으면 기다리던 쪽도 풀린다", () => {
    for (const n of [0, 2]) {
      expect(
        states(n)
          .at(-2)!
          .tries.some((t) => t.blocked),
      ).toBe(true);
      expect(
        states(n)
          .at(-1)!
          .tries.some((t) => t.blocked),
      ).toBe(false);
    }
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([6, 6, 7]);
  });
});
