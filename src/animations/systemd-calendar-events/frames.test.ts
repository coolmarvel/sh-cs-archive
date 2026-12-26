import { describe, expect, it } from "vitest";
import { lengthOf, offset, picks, scenarios, type MonthState, type MoveState } from "./frames";

const months = (i: number) => scenarios("ko")[i].frames.map((f) => f.state as MonthState);

describe("OnCalendar 의 달력 식 장면 (OS-012, CASE-505)", () => {
  it("옮겨 적은 식을 물으면 옛 실험과 같은 답이 나온다", () => {
    const last = scenarios("ko")[0].frames.at(-1)!.state as MoveState;
    expect(last.answer).toEqual({
      normalized: "Mon..Fri *-*-* 09..17:00/15:00",
      next: "Mon 2026-12-21 09:00:00",
    });
  });

  it("요일과 날짜는 둘 다 맞아야 한다", () => {
    const [blank, shown, none, january] = months(1);
    expect(blank.shown).toBe(false);
    expect(picks(shown)).toEqual({ date: [1, 15], weekday: [4, 11, 18, 25] });
    expect(none.runs).toEqual([]);
    expect(january.runs).toEqual([1, 15]);
  });

  it("첫 금요일과 마지막 날을 고른다", () => {
    const [week, friday, ...last] = months(2);
    expect(picks(week).date).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(friday.runs).toEqual([4]);
    expect(last.map((s) => s.runs)).toEqual([[31], [28], [29]]);
    for (const s of last) {
      expect(picks(s).weekday).toBeNull();
      expect(s.runs).toEqual([lengthOf(s)]);
    }
  });

  it("월요일부터 그리면 모든 달이 다섯 줄 안에 든다", () => {
    for (const s of [...months(1), ...months(2)])
      expect(offset(s.year, s.month) + lengthOf(s)).toBeLessThanOrEqual(35);
  });
});
