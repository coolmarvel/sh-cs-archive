import { describe, expect, it } from "vitest";
import { at, parseLine, read } from "../crontab-five-fields/model";
import { DAYS, byDay, byWeekday, runDays, scenarios } from "./frames";

const last = (i: number) => scenarios("ko")[i].frames.at(-1)!.state;

describe("일 칸과 요일 칸 (OS-012, CASE-112)", () => {
  it("달력은 2026년 12월이고 1일은 화요일이다", () => {
    expect(DAYS).toHaveLength(31);
    expect(read(at(2026, 12, 1)).weekday).toBe(2);
    expect(read(at(2026, 12, 31) + 24 * 60).month).toBe(1);
  });

  it("둘 다 별로 시작하지 않으면 하나만 맞아도 돈다", () => {
    const line = parseLine("30 4 1,15 * 5");
    expect(byDay(line)).toEqual([1, 15]);
    expect(byWeekday(line)).toEqual([4, 11, 18, 25]);
    expect(last(0)).toMatchObject({ rule: "either", runs: [1, 4, 11, 15, 18, 25] });
  });

  it("일 칸이 별로 시작하면 둘 다 맞아야 돈다", () => {
    expect(last(1)).toMatchObject({ rule: "both", runs: [11, 25] });
    // 고른 날은 같은데 적는 법만 다른 줄은 하나만 맞아도 돈다
    const same = parseLine("30 4 1-31/2 * 5");
    expect(byDay(same)).toEqual(byDay(parseLine("30 4 */2 * 5")));
    expect(runDays(same)).toHaveLength(16 + 2);
  });

  it("매달 첫 금요일: 이레 동안 뜨고 금요일 하루만 일한다", () => {
    expect(runDays(parseLine("0 12 1-7 * 5"))).toEqual([1, 2, 3, 4, 5, 6, 7, 11, 18, 25]);
    const { runs, gaveUp } = last(2);
    expect(runs).toEqual([4]);
    expect([...runs!, ...gaveUp].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
});
