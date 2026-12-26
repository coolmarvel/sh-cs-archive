import { describe, expect, it } from "vitest";
import { at } from "../crontab-five-fields/model";
import { dayMatches, daysOf, nextElapse, normalized, parseSpec, stamp } from "./model";

const norm = (text: string) => normalized(parseSpec(text));
const nexts = (text: string, from: number, count: number) => {
  const spec = parseSpec(text);
  const all: string[] = [];
  for (let t: number | null = from; all.length < count;) {
    t = nextElapse(spec, t!);
    if (t === null) break;
    all.push(stamp(t));
  }
  return all;
};

describe("systemd 의 달력 식 (OS-012, CASE-505)", () => {
  // systemd.time(7) 262 의 정규화 예시 가운데 장면이 쓰는 모양
  it.each([
    ["Sat,Thu,Mon..Wed,Sat..Sun", "Mon..Thu,Sat,Sun *-*-* 00:00:00"],
    ["Wed *-1", "Wed *-*-01 00:00:00"],
    ["10-15", "*-10-15 00:00:00"],
    ["monday *-12-* 17:00", "Mon *-12-* 17:00:00"],
    ["12..14:10,20,30", "*-*-* 12..14:10,20,30:00"],
    ["05:40", "*-*-* 05:40:00"],
    ["Sat,Sun 12-05 08:05:40", "Sat,Sun *-12-05 08:05:40"],
    ["*:2/3", "*-*-* *:02/3:00"],
    ["weekly", "Mon *-*-* 00:00:00"],
    ["monthly", "*-*-01 00:00:00"],
    ["Mon *-05~07/1", "Mon *-05~07/1 00:00:00"],
  ])("%s 는 %s", (text, form) => {
    expect(norm(text)).toBe(form);
  });

  it("옛 실험의 systemd-analyze calendar 와 같은 때를 낸다", () => {
    const from = at(2026, 12, 18, 17, 47);
    expect(norm("Mon..Fri *-*-* 09..17:00/15")).toBe("Mon..Fri *-*-* 09..17:00/15:00");
    expect(nexts("Mon..Fri *-*-* 09..17:00/15", from, 5)).toEqual([
      "Mon 2026-12-21 09:00:00",
      "Mon 2026-12-21 09:15:00",
      "Mon 2026-12-21 09:30:00",
      "Mon 2026-12-21 09:45:00",
      "Mon 2026-12-21 10:00:00",
    ]);
    // 요일을 빼면 토요일부터
    expect(nexts("*-*-* 09..17:00/15", from, 1)).toEqual(["Sat 2026-12-19 09:00:00"]);
    expect(nexts("Fri *-*-01,15 12:00", from, 4)).toEqual([
      "Fri 2027-01-01 12:00:00",
      "Fri 2027-01-15 12:00:00",
      "Fri 2027-10-01 12:00:00",
      "Fri 2027-10-15 12:00:00",
    ]);
  });

  it("달의 끝에서 센다", () => {
    const last = parseSpec("*-*~01 23:00");
    expect(daysOf(2026, 12, (t) => dayMatches(last, t))).toEqual([31]);
    expect(daysOf(2027, 2, (t) => dayMatches(last, t))).toEqual([28]);
    expect(daysOf(2028, 2, (t) => dayMatches(last, t))).toEqual([29]);
    // 매뉴얼의 보기: 2월의 끝에서 셋째 날, 5월의 마지막 월요일
    expect(daysOf(2027, 2, (t) => dayMatches(parseSpec("*-02~03"), t))).toEqual([26]);
    expect(daysOf(2027, 5, (t) => dayMatches(parseSpec("Mon *-05~07/1"), t))).toEqual([31]);
  });

  it("crontab 줄이나 별에 붙인 걸음은 받지 않는다", () => {
    expect(() => parseSpec("*/15 9-17 * * 1-5")).toThrow();
    expect(() => parseSpec("*:*/15")).toThrow("bad component: */15");
  });
});
