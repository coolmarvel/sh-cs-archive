import { describe, expect, it } from "vitest";
import {
  COST,
  describe as say,
  scenarios,
  totalOf,
  type CopyState,
  type CostState,
  type RaceState,
} from "./frames";

const all = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const copy = all[0] as CopyState[];
const race = all[1] as RaceState[];
const cost = all[2] as CostState[];
const sum = (s: RaceState) => s.rows.reduce((a, r) => a + r.paid, 0);

describe("반정규화 장면", () => {
  it("줄만 고치면 적어 둔 합계가 어긋나고, 함께 고치면 맞는다", () => {
    expect(copy.map((s) => totalOf(s.lines, 1))).toEqual([11, 11, 15, 15, 15]);
    expect(copy.map((s) => s.stored?.[0] ?? null)).toEqual([null, 11, 11, 11, 15]);
    // 2번 주문은 손대지 않았다
    for (const s of copy.slice(1)) expect(s.stored?.[1]).toBe(totalOf(s.lines, 2));
  });

  it("다시 세는 트리거는 둘이 함께 넣으면 한쪽을 놓친다", () => {
    expect(race.map((s) => s.total)).toEqual([0, 7, 7, 2, 2, 9]);
    expect(race.map(sum)).toEqual([0, 7, 9, 9, 9, 9]);
    // T2 가 센 줄은 제 줄뿐이고, 그 값이 합계가 된다
    const seen = race[3].rows.filter((r) => race[3].counted!.includes(r.by));
    expect(seen.reduce((a, r) => a + r.paid, 0)).toBe(race[3].total);
    expect(race[2].status).toEqual({ T1: "writing", T2: "waiting" });
  });

  it("한 줄을 고치는 일은 나눈 쪽이, 모두 더하는 일은 한 장이 싸다", () => {
    expect(cost.map((s) => s.shown)).toEqual([0, 1, 2, 3, 3]);
    expect(COST.move.parts).toBeLessThan(COST.move.sheet);
    expect(COST.order.parts).toBeLessThan(0.1);
    expect(COST.cities.sheet).toBeLessThan(COST.cities.parts);
    expect(COST.stored).toBeLessThan(COST.cities.sheet / 1000);
  });

  it("말로 옮긴 상태", () => {
    expect(say(race[3])).toBe(
      "T1 확정함, T2 고치는 중 / 줄 컵 7, 펜 2(확정 전) / 적힌 합계 2 / 더한 줄 T2 / 다시 세기",
    );
  });
});
