import { describe, expect, it } from "vitest";
import {
  DAYS_EXPRS,
  MISSED_LAST,
  MISSED_OFF,
  MISSED_ON,
  NEXT_LINE,
  NEXT_NOW,
  SCENARIOS,
  checkDay,
  civil,
  cronFrames,
  dayRule,
  daysInMonth,
  iso,
  matches,
  nextRuns,
  parseField,
  parseLine,
  searchNext,
  stateLine,
  toMinute,
  type DaysState,
  type MissedState,
  type NextState,
} from "./frames";

const banned =
  /[\u2014\u2013\u2190-\u21ff\u27f5-\u27ff\u2460-\u24ff\u2776-\u2793\u{1f300}-\u{1faff}\u2600-\u27bf]/u;

describe("달력 시각", () => {
  it("요일과 달의 날 수", () => {
    expect(civil(toMinute(1970, 1, 1)).wd).toBe(4);
    expect(civil(toMinute(2026, 12, 18, 17, 47))).toEqual({
      y: 2026,
      mo: 12,
      d: 18,
      h: 17,
      mi: 47,
      wd: 5,
    });
    expect(civil(toMinute(2027, 1, 1)).wd).toBe(5);
    expect(daysInMonth(2026, 12)).toBe(31);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2027, 2)).toBe(28);
    expect(iso(toMinute(2026, 12, 21, 9, 0))).toBe("2026-12-21 Mon 09:00");
  });
});

describe("crontab 칸 풀기 (데비안 cron 3.0pl1)", () => {
  it("별, 걸음, 범위, 목록, 이름", () => {
    expect(parseField("minute", "*/15")).toMatchObject({ values: [0, 15, 30, 45], star: true });
    expect(parseField("hour", "9-17").values).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17]);
    expect(parseField("hour", "0-23/2").values).toHaveLength(12);
    expect(parseField("dom", "1-9/2").values).toEqual([1, 3, 5, 7, 9]);
    expect(parseField("dom", "1-3,7-9").values).toEqual([1, 2, 3, 7, 8, 9]);
    expect(parseField("dow", "7").values).toEqual([0]);
    expect(parseField("dow", "0,7").values).toEqual([0]);
    // 설명서는 이름의 범위를 허용하지 않는다고 적지만 실험한 crontab 은 mon-fri 를 받았다 (lab e4)
    expect(parseField("dow", "mon-fri").values).toEqual([1, 2, 3, 4, 5]);
    expect(parseField("month", "Dec").values).toEqual([12]);
    expect(parseField("dom", "*/2")).toMatchObject({ star: true });
    expect(parseField("dom", "1,15")).toMatchObject({ star: false });
  });

  it("범위 밖은 거절 (실험: bad day-of-month, bad minute)", () => {
    expect(() => parseField("dom", "0")).toThrow();
    expect(() => parseField("minute", "60")).toThrow();
    expect(() => parseField("hour", "*/0")).toThrow();
  });

  it("다섯 칸만 받는다. 스프링의 여섯 칸 식은 칸 수가 다르다", () => {
    expect(() => parseLine("0 */15 9-17 * * MON-FRI")).toThrow(/need 5 fields/);
    expect(() => parseLine("*/15 9-17 * *")).toThrow();
  });

  it("날짜 규칙: 둘 다 제한이면 OR, 하나라도 * 로 시작하면 AND", () => {
    expect(dayRule(parseLine(DAYS_EXPRS.or))).toBe("or");
    expect(dayRule(parseLine(DAYS_EXPRS.star))).toBe("and");
    expect(dayRule(parseLine("0 0 * * 0"))).toBe("and");
    expect(dayRule(parseLine("0 0 1 * *"))).toBe("and");
    expect(dayRule(parseLine(DAYS_EXPRS.or), "and")).toBe("and");
  });

  it("실험 e3 (faketime 으로 12월 4, 8, 11, 15일 정오) 과 같은 결과", () => {
    const lines = {
      A: parseLine("0 12 1,15 * 5"),
      B: parseLine("0 12 * * 5"),
      C: parseLine("0 12 */2 * 5"),
      D: parseLine("0 12 1,15 * *"),
    };
    const ran = (d: number) =>
      (Object.keys(lines) as (keyof typeof lines)[]).filter((k) =>
        matches(lines[k], toMinute(2026, 12, d, 12, 0)),
      );
    expect(ran(4)).toEqual(["A", "B"]);
    expect(ran(8)).toEqual([]);
    expect(ran(11)).toEqual(["A", "B", "C"]);
    expect(ran(15)).toEqual(["A", "D"]);
    expect(matches(lines.A, toMinute(2026, 12, 4, 12, 1))).toBe(false);
  });
});

describe("레슨 본문의 계산", () => {
  it("스프링 식을 crontab 에 붙이면 앞 다섯 칸은 분 0, 시 0 과 15, 일 9 ~ 17", () => {
    const line = parseLine("0 */15 9-17 * *");
    expect(line.fields.hour.values).toEqual([0, 15]);
    expect(line.fields.dom.values).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17]);
    expect(dayRule(line)).toBe("and");
    expect(nextRuns(line, toMinute(2026, 12, 1), 3).map(iso)).toEqual([
      "2026-12-09 Wed 00:00",
      "2026-12-09 Wed 15:00",
      "2026-12-10 Thu 00:00",
    ]);
  });

  it("첫 금요일을 0 12 1-7 * 5 로 쓰면 OR 라서 1 ~ 7일과 모든 금요일", () => {
    const line = parseLine("0 12 1-7 * 5");
    const days = Array.from({ length: 31 }, (_, i) => i + 1).filter((d) =>
      matches(line, toMinute(2026, 12, d, 12, 0)),
    );
    expect(days).toEqual([1, 2, 3, 4, 5, 6, 7, 11, 18, 25]);
    // 같은 칸을 AND 로 읽으면 (systemd Fri *-*-01..07, 스프링 0 0 12 1-7 * FRI) 실험 e13 과 같다
    expect(nextRuns(line, toMinute(2026, 12, 1), 3, "and").map(iso)).toEqual([
      "2026-12-04 Fri 12:00",
      "2027-01-01 Fri 12:00",
      "2027-02-05 Fri 12:00",
    ]);
  });
});

describe("다음 실행 찾기", () => {
  it("실험 e1, e11 과 같은 시각", () => {
    const line = parseLine(NEXT_LINE);
    expect(nextRuns(line, NEXT_NOW, 5).map(iso)).toEqual([
      "2026-12-21 Mon 09:00",
      "2026-12-21 Mon 09:15",
      "2026-12-21 Mon 09:30",
      "2026-12-21 Mon 09:45",
      "2026-12-21 Mon 10:00",
    ]);
    // 요일 없는 systemd 식 *-*-* 09..17:00/15:00 은 토요일 09:00 (e1 첫 줄)
    expect(iso(searchNext(parseLine("*/15 9-17 * * *"), NEXT_NOW).result)).toBe(
      "2026-12-19 Sat 09:00",
    );
    // 17시도 들어 있어 17:45 까지
    expect(iso(searchNext(line, toMinute(2026, 12, 21, 17, 30)).result)).toBe(
      "2026-12-21 Mon 17:45",
    );
  });

  it("systemd 와 스프링처럼 늘 AND 로 읽으면 Fri 1,15 는 2027-01-01, 01-15, 10-01, 10-15 (e1, e11)", () => {
    const line = parseLine(DAYS_EXPRS.or);
    expect(nextRuns(line, toMinute(2026, 12, 1) - 1, 4, "and").map(iso)).toEqual([
      "2027-01-01 Fri 12:00",
      "2027-01-15 Fri 12:00",
      "2027-10-01 Fri 12:00",
      "2027-10-15 Fri 12:00",
    ]);
  });

  it("이룰 수 없는 식은 5년 안에 못 찾으면 오류", () => {
    expect(() => searchNext(parseLine("0 0 31 2 *"), NEXT_NOW)).toThrow(/no match/);
  });
});

describe("CASE-111 다음 실행 시나리오", () => {
  for (const locale of ["ko", "en"] as const) {
    it(`${locale}: 8단계, 칸 실패 차례와 결과`, () => {
      const f = cronFrames("next", locale);
      expect(f).toHaveLength(8);
      const st = f.map((x) => x.state as NextState);
      expect(st[0].candidate).toBeNull();
      expect(st[0].fields.map((x) => x.text)).toEqual(["*/15", "9-17", "*", "*", "1-5"]);
      expect(st.slice(1, 7).map((s) => s.failed)).toEqual([
        "minute",
        "hour",
        "day",
        "day",
        "hour",
        null,
      ]);
      expect(st.slice(1, 7).map((s) => iso(s.candidate!))).toEqual([
        "2026-12-18 Fri 17:48",
        "2026-12-18 Fri 18:00",
        "2026-12-19 Sat 00:00",
        "2026-12-20 Sun 00:00",
        "2026-12-21 Mon 00:00",
        "2026-12-21 Mon 09:00",
      ]);
      expect(st[3].day).toEqual({ dom: true, dow: false, rule: "and", ok: false });
      expect(st[7].runs.map(iso)).toEqual([
        "2026-12-21 Mon 09:00",
        "2026-12-21 Mon 09:15",
        "2026-12-21 Mon 09:30",
      ]);
      // 후보는 늘 앞으로만 간다
      for (let i = 2; i < 7; i++) expect(st[i].candidate!).toBeGreaterThan(st[i - 1].candidate!);
    });
  }

  it("요약 줄", () => {
    const f = cronFrames("next", "ko");
    expect(stateLine(f[1].state)).toBe(
      "line */15 9-17 * * 1-5; now 2026-12-18 Fri 17:47; cand 2026-12-18 Fri 17:48; fail minute -> 2026-12-18 Fri 18:00",
    );
    expect(stateLine(f[6].state)).toBe(
      "line */15 9-17 * * 1-5; now 2026-12-18 Fri 17:47; cand 2026-12-21 Mon 09:00; match; runs 2026-12-21 Mon 09:00",
    );
  });
});

describe("CASE-112 날짜 두 칸 시나리오", () => {
  for (const locale of ["ko", "en"] as const) {
    it(`${locale}: 7단계, OR 6번, */2 의 AND 2번, systemd 와 스프링의 AND 0번`, () => {
      const f = cronFrames("days", locale);
      expect(f).toHaveLength(7);
      const st = f.map((x) => x.state as DaysState);
      expect(st[0].cells).toHaveLength(31);
      expect(st[0].cells[0]).toMatchObject({ day: 1, wd: 2, dom: null, dow: null, run: null });
      expect(st[1].cells.filter((c) => c.dom).map((c) => c.day)).toEqual([1, 15]);
      expect(st[2].cells.filter((c) => c.dow).map((c) => c.day)).toEqual([4, 11, 18, 25]);
      expect(st[3]).toMatchObject({ rule: "or", runs: [1, 4, 11, 15, 18, 25], reader: "cron" });
      expect(st[4]).toMatchObject({ expr: "0 12 */2 * 5", rule: "and", domStar: true });
      expect(st[4].cells.filter((c) => c.dom)).toHaveLength(16);
      expect(st[5].runs).toEqual([11, 25]);
      expect(st[6]).toMatchObject({
        reader: "systemd",
        rule: "and",
        runs: [],
        springExpr: "0 0 12 1,15 * FRI",
      });
      expect(iso(st[6].next!)).toBe("2027-01-01 Fri 12:00");
    });
  }

  it("요약 줄", () => {
    const f = cronFrames("days", "en");
    expect(stateLine(f[3].state)).toBe(
      "cron 0 12 1,15 * 5; dom 1,15; dow 4,11,18,25; rule or; runs 1,4,11,15,18,25",
    );
    expect(stateLine(f[6].state)).toBe(
      "systemd Fri *-*-01,15 12:00; dom 1,15; dow 4,11,18,25; rule and; runs -; next 2027-01-01 Fri 12:00",
    );
  });

  it("checkDay 는 칸별 맞음과 규칙을 함께 준다", () => {
    expect(checkDay(parseLine(DAYS_EXPRS.or), toMinute(2026, 12, 4))).toEqual({
      dom: false,
      dow: true,
      rule: "or",
      ok: true,
    });
  });
});

describe("CASE-113 꺼진 동안 시나리오", () => {
  for (const locale of ["ko", "en"] as const) {
    it(`${locale}: 8단계, 놓친 03:00 은 Persistent=true 만 켜질 때 따라잡는다`, () => {
      const f = cronFrames("missed", locale);
      expect(f).toHaveLength(8);
      const st = f.map((x) => x.state as MissedState);
      expect(st.map((s) => s.event)).toEqual([
        "start",
        "shutdown",
        "scheduled",
        "boot-cron",
        "boot-timer",
        "boot-persistent",
        "daily",
        "summary",
      ]);
      expect(st[1]).toMatchObject({ power: "off", time: MISSED_OFF });
      expect(iso(st[2].time)).toBe("2026-12-16 Wed 03:00");
      for (const l of st[2].lanes) {
        expect(l.missed.map(iso)).toEqual(["2026-12-16 Wed 03:00"]);
        expect(l.ranNow).toBe(false);
      }
      // 꺼진 동안은 아무도 돌지 않는다
      for (const s of st) if (s.power === "off") expect(s.lanes.every((l) => !l.ranNow)).toBe(true);
      const lane = (s: MissedState, n: string) => s.lanes.find((l) => l.lane === n)!;
      expect(lane(st[3], "cron").runs).toEqual([MISSED_LAST]);
      expect(iso(lane(st[3], "cron").next!)).toBe("2026-12-17 Thu 03:00");
      expect(lane(st[4], "timer").runs).toEqual([MISSED_LAST]);
      expect(lane(st[5], "persistent")).toMatchObject({
        runs: [MISSED_LAST, MISSED_ON],
        stamp: MISSED_ON,
        ranNow: true,
      });
      expect(st[6].lanes.every((l) => l.ranNow)).toBe(true);
      expect(st[7].lanes.map((l) => l.runs.length)).toEqual([2, 2, 3]);
      expect(st[7].lanes.every((l) => !l.ranNow)).toBe(true);
    });
  }

  it("요약 줄", () => {
    const f = cronFrames("missed", "ko");
    expect(stateLine(f[5].state)).toBe(
      "t 2026-12-16 Wed 08:20; power on; cron runs 1 last 12-15 Tue 03:00 next 12-17 Thu 03:00; timer runs 1 last 12-15 Tue 03:00 next 12-17 Thu 03:00; persistent runs 2 last 12-16 Wed 08:20 next 12-17 Thu 03:00 stamp 12-16 Wed 08:20",
    );
  });
});

describe("문구", () => {
  it("모든 시나리오, 두 언어, 모든 단계에 설명이 있고 금지 글리프와 굵게가 없다", () => {
    for (const sc of SCENARIOS)
      for (const locale of ["ko", "en"] as const) {
        const f = cronFrames(sc, locale);
        for (const x of f) {
          expect(x.caption.length).toBeGreaterThan(10);
          expect(x.caption).not.toMatch(banned);
          expect(x.caption).not.toMatch(/\*\*/);
        }
        // 두 언어의 상태는 같다
        const other = cronFrames(sc, locale === "ko" ? "en" : "ko");
        expect(f.map((x) => stateLine(x.state))).toEqual(other.map((x) => stateLine(x.state)));
      }
  });

  it("한국어 설명에 닫는 괄호 바로 뒤 조사가 없다", () => {
    for (const sc of SCENARIOS)
      for (const x of cronFrames(sc, "ko"))
        expect(x.caption).not.toMatch(/\)\s?[은는이가을를과와도에의로]/);
  });
});
