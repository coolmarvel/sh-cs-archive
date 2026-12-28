import { describe as suite, expect, it } from "vitest";
import {
  COLUMNS,
  FAR,
  copiesPerAdd,
  scenarios,
  total,
  type CostState,
  type GrowState,
} from "./frames";

suite("늘어나는 배열 (CASE-542)", () => {
  const [grow, double, one] = scenarios("ko");

  it("가득 차면 두 배로 옮기고, 그다음 넣기는 옮기지 않는다", () => {
    const rows = grow.frames.map((f) => f.state as GrowState);
    expect(rows.map((s) => s.copied)).toEqual([0, 0, 4, 4, 0]);
    expect(rows[2].fresh).toEqual(["A", "B", "C", "D", null, null, null, null]);
    expect(rows[3]).toMatchObject({ old: null, waiting: null });
    expect(rows[4].fresh!.every(Boolean)).toBe(true);
  });

  it("넣을 때마다 옮긴 수: 두 배는 1, 2, 4, 8 에서만 비싸고 한 칸씩은 늘 비싸다", () => {
    const last = (s: typeof double) => (s.frames.at(-1)!.state as CostState).costs;
    expect(last(double)).toEqual([0, 1, 2, 0, 4, 0, 0, 0, 8]);
    expect(last(one)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
    expect([total(last(double)), total(last(one))]).toEqual([15, 36]);
    expect(last(double)).toHaveLength(COLUMNS);
  });

  it("두 배로 늘리면 몇 번을 넣어도 한 번 평균이 2 보다 작다", () => {
    const costs = copiesPerAdd(5000, "double");
    let sum = 0;
    for (const [i, c] of costs.entries()) {
      sum += c;
      expect(sum).toBeLessThan(2 * (i + 1));
    }
    expect(total(copiesPerAdd(FAR, "double"))).toBe(1023);
    expect(total(copiesPerAdd(FAR, "one"))).toBe((FAR * (FAR - 1)) / 2);
  });

  it("본문의 표: 한 칸에서 시작해 백만 개를 넣으며 옮긴 수", () => {
    const moved = (n: number, grow: (room: number) => number) => {
      let sum = 0;
      for (let room = 1; room < n; room = grow(room)) sum += room;
      return sum;
    };
    const half = (room: number) => Math.max(room + 1, Math.floor(room * 1.5));
    expect(moved(1_000_000, (r) => r * 2)).toBe(1_048_575);
    expect(moved(1_000_000, half)).toBe(2_099_753);
    expect(moved(1_000_000, (r) => r + 1_000)).toBe(499_501_000);
    expect(moved(1_000_000, (r) => r + 1)).toBe(499_999_500_000);
    expect(moved(1_100_000, (r) => r * 2) / 1_100_000).toBeCloseTo(1.9, 1);
    expect(moved(1_100_000, half) / 1_100_000).toBeCloseTo(2.9, 1);
  });
});
