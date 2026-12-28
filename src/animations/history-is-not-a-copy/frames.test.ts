import { describe, expect, it } from "vitest";
import {
  describe as say,
  holds,
  monthAt,
  overlaps,
  priceOn,
  scenarios,
  type DatesState,
  type SumState,
} from "./frames";

const all = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const [today, written] = all.slice(0, 2) as SumState[][];
const dates = all[2] as DatesState[];
const sums = (s: SumState) => s.answer.map((a) => a.sum);

describe("이력 장면", () => {
  it("지금 값으로 더하면 지난 주문의 합계가 바뀌고, 받은 값으로 더하면 그대로다", () => {
    expect(today.map(sums)).toEqual([
      [11, 10],
      [11, 10],
      [13, 15],
      [13, 15],
    ]);
    expect(written.map(sums)).toEqual([
      [11, 10],
      [11, 10],
      [11, 10],
      [11, 10, 3],
    ]);
    // 값을 고친 뒤에도 앞의 줄에 적힌 받은 값은 그대로다
    for (const s of written)
      expect(s.lines.slice(0, 3)).toEqual(written[0].lines.map((l) => ({ ...l })));
  });

  it("하루에는 값이 하나뿐이고, 끝나는 날은 다음 기간에 든다", () => {
    expect(priceOn(dates[1].periods, dates[1].ask!)).toBe(2);
    expect(priceOn(dates[2].periods, dates[2].ask!)).toBe(3);
    const wrong = dates[3].refused!;
    expect(dates[3].periods.filter((p) => overlaps(p, wrong))).toHaveLength(2);
    const last = dates[4].periods;
    for (const [i, a] of last.entries())
      for (const b of last.slice(i + 1)) expect(overlaps(a, b)).toBe(false);
    for (const day of ["2026-01-01", "2026-05-31", "2026-06-01", "2027-01-01"])
      expect(last.filter((p) => holds(p, day))).toHaveLength(1);
    expect(priceOn(last, "2026-05-31")).toBe(3);
    expect(priceOn(last, "2026-06-01")).toBe(4);
  });

  it("날짜를 가로 자리로 바꾼다", () => {
    expect(monthAt("2026-01-01")).toBe(0);
    expect(monthAt("2026-03-01")).toBe(2);
    expect(monthAt("2026-02-15")).toBe(1.5);
  });

  it("말로 옮긴 상태", () => {
    expect(say(dates[2])).toBe(
      "2 (2026-01-01 ~ 2026-03-01), 3 (2026-03-01 ~ 끝 없음) / 2026-03-01 의 값 3",
    );
  });
});
