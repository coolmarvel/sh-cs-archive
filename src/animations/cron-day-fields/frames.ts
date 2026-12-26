// 일 칸과 요일 칸 (OS-012, CASE-112). 2026년 12월 달력에서 어느 날에 도는지를 crontab-five-fields/model.ts 의
// 규칙으로 구한다. 첫 시나리오는 하나만 맞아도 되는 줄, 둘째는 별로 시작해 둘 다 맞아야 하는 줄,
// 셋째는 매달 첫 금요일이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  at,
  dayMatches,
  eitherDay,
  parseLine,
  read,
  type CronLine,
} from "../crontab-five-fields/model";

/** 2026년 12월 1일은 화요일 */
export const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const noon = (day: number) => at(2026, 12, day);

export const byDay = (line: CronLine) => DAYS.filter((d) => line.values.day.has(read(noon(d)).day));
export const byWeekday = (line: CronLine) =>
  DAYS.filter((d) => line.values.weekday.has(read(noon(d)).weekday));
export const runDays = (line: CronLine) => DAYS.filter((d) => dayMatches(line, noon(d)));

export interface CalendarState {
  /** 시각 다섯 칸 */
  line: string;
  /** 명령에 붙인 검사 */
  guard: boolean;
  /** 일 칸이 고른 날. 아직 보지 않았으면 null */
  day: number[] | null;
  weekday: number[] | null;
  /** 두 칸을 잇는 규칙 */
  rule: "either" | "both" | null;
  /** 명령을 띄우는 날. 아직 정하지 않았으면 null */
  runs: number[] | null;
  /** 명령이 떴지만 요일을 보고 바로 끝난 날 */
  gaveUp: number[];
  ask: boolean;
}

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: CalendarState): string {
  const part = (name: string, days: number[] | null) =>
    days ? ` | ${name}: ${days.join(" ")}` : "";
  return (
    `${s.line}${s.guard ? " [weekday test]" : ""}${part("day field", s.day)}` +
    `${part("weekday field", s.weekday)}${s.rule ? ` | ${s.rule} must match` : ""}` +
    `${part("runs", s.runs)}${s.gaveUp.length ? ` | gave up: ${s.gaveUp.join(" ")}` : ""}`
  );
}

export function scenarios(locale: Locale): Scenario<CalendarState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (state: CalendarState, ko: string, en: string): Frame<CalendarState> => ({
    state,
    caption: say(ko, en),
  });
  const start = (line: string, guard = false): CalendarState => ({
    line,
    guard,
    day: null,
    weekday: null,
    rule: null,
    runs: null,
    gaveUp: [],
    ask: false,
  });
  /** 같은 줄을 한 걸음씩 더 본 상태들 */
  const look = (text: string) => {
    const line = parseLine(text);
    const seen = { ...start(text), day: byDay(line) };
    const both = { ...seen, weekday: byWeekday(line) };
    const rule: CalendarState = { ...both, rule: eitherDay(line) ? "either" : "both" };
    return { start: start(text), seen, both, rule, done: { ...rule, runs: runDays(line) } };
  };

  const or = look("30 4 1,15 * 5");
  const and = look("30 4 */2 * 5");
  const first = look("0 12 1-7 * 5");
  const fixed = { ...start("0 12 1-7 * *", true), runs: byDay(parseLine("0 12 1-7 * *")) };

  return [
    {
      label: say("하나만 맞아도", "Either is enough"),
      frames: [
        step(
          or.start,
          "2026년 12월입니다. 일 칸에 1일과 15일을, 요일 칸에 금요일을 함께 적었습니다.",
          "December 2026. The day field holds the 1st and 15th, the weekday field Friday.",
        ),
        step(
          or.seen,
          "일 칸이 고른 날은 1일과 15일입니다.",
          "The day field picks the 1st and the 15th.",
        ),
        step(
          or.both,
          "요일 칸이 고른 날은 금요일 네 번입니다. 1일과 15일은 금요일이 아닙니다.",
          "The weekday field picks four Fridays. Neither the 1st nor the 15th is a Friday.",
        ),
        step(
          { ...or.both, ask: true },
          "그러면 이 줄은 12월에 한 번도 돌지 않을까요?",
          "So will this line never run in December?",
        ),
        step(
          or.done,
          "아닙니다. 날짜 두 칸은 하나만 맞아도 됩니다. 12월에 여섯 번 돕니다.",
          "It will. For the two day fields, one match is enough: six runs in December.",
        ),
      ],
    },
    {
      label: say("별로 시작하면", "Starting with a star"),
      frames: [
        step(
          and.start,
          "일 칸을 */2 로 바꿨습니다. 1일부터 하루씩 건너뛴 날입니다.",
          "The day field is now */2: every second day, starting from the 1st.",
        ),
        step(
          and.seen,
          "고른 날은 홀수 날 열여섯 번입니다. 29, 31일 다음은 다시 1일입니다.",
          "It picks the sixteen odd days. After the 29th and 31st comes the 1st again.",
        ),
        step(and.both, "요일 칸은 그대로 금요일입니다.", "The weekday field is still Friday."),
        step(
          and.rule,
          "일 칸이 별로 시작합니다. 데비안의 cron 은 이때 둘 다 맞아야 돌립니다.",
          "The day field starts with a star. Debian's cron then wants both to match.",
        ),
        step(
          and.done,
          "홀수 날이면서 금요일인 11일과 25일만 남습니다. 첫 글자 하나가 규칙을 바꿨습니다.",
          "Only the 11th and 25th are odd Fridays. One first character changed the rule.",
        ),
      ],
    },
    {
      label: say("매달 첫 금요일", "First Friday"),
      frames: [
        step(
          first.start,
          "첫 금요일은 늘 1일과 7일 사이입니다. 그래서 일 칸에 1-7, 요일 칸에 5를 적었습니다.",
          "The first Friday is always between the 1st and the 7th, so we write 1-7 and 5.",
        ),
        step(
          first.done,
          "하나만 맞아도 되므로 1일부터 7일까지 날마다, 그리고 금요일마다 돕니다.",
          "One match is enough, so it runs on each day from 1 to 7 and on every Friday.",
        ),
        step(
          { ...fixed },
          "요일 칸을 비우고, 요일은 명령이 확인하게 합니다. cron 은 이레 동안 날마다 띄웁니다.",
          "Leave the weekday field open and let the command check it. cron starts it 7 times.",
        ),
        step(
          { ...fixed, runs: [4], gaveUp: [1, 2, 3, 5, 6, 7] },
          "엿새는 금요일이 아니라 바로 끝나고, 4일에만 진짜 일을 합니다.",
          "On six days it is not Friday and the job ends at once. Only the 4th does real work.",
        ),
      ],
    },
  ];
}
