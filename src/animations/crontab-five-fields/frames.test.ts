import { describe, expect, it } from "vitest";
import { FRIDAY, LINE, clock, dayName, scenarios } from "./frames";
import { at, dayMatches, parseField, parseLine, runsAt, type Minute } from "./model";

const list = (field: Parameters<typeof parseField>[0], text: string) =>
  [...parseField(field, text)].sort((a, b) => a - b);

/** 1분씩 세며 찾은 다음 실행들 (답을 아는 느린 방법) */
function slowRuns(line: string, from: Minute, count: number): Minute[] {
  const cron = parseLine(line);
  const found: Minute[] = [];
  for (let t = from; found.length < count; t++) if (runsAt(cron, t)) found.push(t);
  return found;
}

describe("crontab 의 칸 읽기 (OS-012)", () => {
  it("별, 범위, 목록, 걸음을 푼다", () => {
    expect(list("minute", "*/15")).toEqual([0, 15, 30, 45]);
    expect(list("minute", "*/40")).toEqual([0, 40]);
    expect(list("hour", "9-17/2")).toEqual([9, 11, 13, 15, 17]);
    expect(list("hour", "1-3,7-9")).toEqual([1, 2, 3, 7, 8, 9]);
    expect(list("day", "*/2")).toHaveLength(16);
  });

  it("요일의 0 과 7 은 모두 일요일이다", () => {
    expect(list("weekday", "7")).toEqual([0]);
    expect(list("weekday", "5-7")).toEqual([0, 5, 6]);
  });

  it("범위를 벗어난 값과, 숫자 하나에 붙인 걸음은 거절한다", () => {
    expect(() => parseField("day", "0")).toThrow();
    expect(() => parseField("minute", "60")).toThrow();
    expect(() => parseField("minute", "5/15")).toThrow();
  });
});

describe("다음 실행 (CASE-111)", () => {
  it("건너뛰며 찾은 답은 1분씩 세어 찾은 답과 같다", () => {
    const { found } = scenarios("ko")[1].frames.at(-1)!.state;
    expect(found).toEqual(slowRuns("*/15 9-17 * * 1-5", FRIDAY + 1, 3));
    expect(found.map((t) => `${dayName("en", t)} ${clock(t)}`)).toEqual([
      "Mon 09:00",
      "Mon 09:15",
      "Mon 09:30",
    ]);
  });

  it("하루의 마지막 실행은 17:45 다", () => {
    const day = Array.from({ length: 24 * 60 }, (_, i) => at(2026, 12, 21) + i);
    const runs = day.filter((t) => runsAt(LINE, t));
    expect(runs).toHaveLength(9 * 4);
    expect(clock(runs.at(-1)!)).toBe("17:45");
  });

  it("시계 그림은 앞으로만 돌고 시각과 같은 자리를 가리킨다", () => {
    for (const { frames } of scenarios("ko")) {
      const dials = frames.map((f) => f.state.dial);
      expect(dials).toEqual([...dials].sort((a, b) => a - b));
      for (const { state } of frames)
        if (state.t !== null) expect(Math.abs(state.dial - state.t) % 720).toBe(0);
    }
  });
});

describe("일 칸과 요일 칸 (CASE-112)", () => {
  const days = (line: string) =>
    Array.from({ length: 31 }, (_, i) => i + 1).filter((d) =>
      dayMatches(parseLine(line), at(2026, 12, d)),
    );

  it("둘 다 별로 시작하지 않으면 하나만 맞아도 된다", () => {
    expect(days("30 4 1,15 * 5")).toEqual([1, 4, 11, 15, 18, 25]);
  });

  it("하나라도 별로 시작하면 둘 다 맞아야 한다", () => {
    expect(days("30 4 */2 * 5")).toEqual([11, 25]);
    expect(days("30 4 * * 5")).toEqual([4, 11, 18, 25]);
    expect(days("30 4 1,15 * *")).toEqual([1, 15]);
  });
});
