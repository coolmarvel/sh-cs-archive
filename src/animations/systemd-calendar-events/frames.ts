// OnCalendar 의 달력 식 (OS-012). 첫 시나리오는 crontab 의 줄을 조각마다 옮겨 적고, 나머지 둘은 식이 고른 날을 달력에 칠한다.
// 고른 날, 정규화한 모양, 다음 때는 모두 model.ts 로 셈한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { at } from "../crontab-five-fields/model";
import {
  dateMatches,
  dayMatches,
  daysIn,
  daysOf,
  nextElapse,
  normalized,
  parseSpec,
  stamp,
  weekdayMatches,
} from "./model";

export const CRONTAB = "*/15 9-17 * * 1-5";
export const CALENDAR = "Mon..Fri *-*-* 09..17:00/15";
/** 다음 때를 묻는 지금: 금요일 17:47 */
export const ASKED = at(2026, 12, 18, 17, 47);

export interface MoveState {
  kind: "move";
  /** 옮겨 적은 조각의 수: 요일, 날짜, 시각 */
  moved: 0 | 1 | 2 | 3;
  /** systemd-analyze calendar 의 답. 아직 묻지 않았으면 null */
  answer: { normalized: string; next: string } | null;
}

export interface MonthState {
  kind: "month";
  expr: string;
  year: number;
  month: number;
  /** 조각마다 고른 날을 칠했나 */
  shown: boolean;
  /** 울리는 날들. 아직 모르면 null */
  runs: number[] | null;
}

export type CalendarState = MoveState | MonthState;

/** 식의 두 조각이 그 달에서 고른 날들. 요일을 적지 않은 식은 weekday 가 null 이다 */
export function picks({ expr, year, month }: MonthState) {
  const spec = parseSpec(expr);
  return {
    date: daysOf(year, month, (t) => dateMatches(spec, t)),
    weekday: spec.weekdays ? daysOf(year, month, (t) => weekdayMatches(spec, t)) : null,
  };
}

/** 1일의 요일 자리. 월요일이 0 이다 */
export const offset = (year: number, month: number) =>
  (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;

export const lengthOf = ({ year, month }: MonthState) => daysIn(year, month);

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: CalendarState): string {
  if (s.kind === "move") {
    const pieces = CALENDAR.split(" ").slice(0, s.moved).join(" ");
    return `crontab ${CRONTAB} | OnCalendar ${pieces || "nothing yet"}${s.answer ? ` | next ${s.answer.next}` : ""}`;
  }
  const { date, weekday } = picks(s);
  const list = (days: number[] | null) => days?.join(", ") || "none";
  return `${s.expr} | ${s.year}-${s.month} | ${s.shown ? `date picks ${list(date)}${weekday ? `, weekday picks ${list(weekday)}` : ""}` : "not checked"}${s.runs ? ` | fires on ${list(s.runs)}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<CalendarState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (state: CalendarState, ko: string, en: string): Frame<CalendarState> => ({
    state,
    caption: say(ko, en),
  });
  const move = (moved: MoveState["moved"], asked = false): MoveState => {
    const spec = parseSpec(CALENDAR);
    return {
      kind: "move",
      moved,
      answer: asked
        ? { normalized: normalized(spec), next: stamp(nextElapse(spec, ASKED)!) }
        : null,
    };
  };
  const month = (
    expr: string,
    [year, m]: readonly [number, number],
    how: "blank" | "picks" | "runs",
  ): MonthState => ({
    kind: "month",
    expr,
    year,
    month: m,
    shown: how !== "blank",
    runs: how === "runs" ? daysOf(year, m, (t) => dayMatches(parseSpec(expr), t)) : null,
  });
  const december = [2026, 12] as const;
  const both = "Fri *-*-01,15 12:00";
  const first = "Fri *-*-01..07 12:00";
  const last = "*-*~01 23:00";
  return [
    {
      label: say("옮겨 적기", "From crontab"),
      frames: [
        step(
          move(0),
          "crontab 의 줄을 옮겨 적어 봅니다. 평일 9시부터 17시까지 15분마다 도는 줄입니다.",
          "Let us rewrite a crontab line: weekdays, from 9 to 17 o'clock, every 15 minutes.",
        ),
        step(
          move(1),
          "요일이 맨 앞으로 갑니다. 숫자 대신 이름으로 적고, 범위는 점 두 개입니다.",
          "The weekday moves to the front. It is written as a name, and a range has two dots.",
        ),
        step(
          move(2),
          "일과 월은 년-월-일이 됩니다. 해가 하나 더 있고, 큰 것부터 적습니다.",
          "Day and month become year-month-day. The year is new, and the biggest unit comes first.",
        ),
        step(
          move(3),
          "시와 분은 시:분이 됩니다. 15분마다는 00/15, 곧 0분부터 15분씩입니다.",
          "Hour and minute become hour:minute. Every 15 minutes is 00/15: from 0 in steps of 15.",
        ),
        step(
          move(3, true),
          "명령에 넣어 확인합니다. 금요일 17:47 에 물으니 다음은 월요일 9시라고 합니다.",
          "Now check it with the command. Asked on Friday at 17:47, it says Monday, nine o'clock.",
        ),
      ],
    },
    {
      label: say("둘 다 맞아야", "Both must match"),
      frames: [
        step(
          month(both, december, "blank"),
          "금요일과, 1일과 15일을 함께 적었습니다. cron 이라면 하나만 맞아도 돌았습니다.",
          "Friday together with the 1st and the 15th. In cron, one match would have been enough.",
        ),
        step(
          month(both, december, "picks"),
          "보라는 날짜가 고른 날, 청록은 요일이 고른 날입니다. 겹치는 날이 없습니다.",
          "Violet days are picked by the date, teal ones by the weekday. No day is in both.",
        ),
        step(
          month(both, december, "runs"),
          "systemd 는 늘 둘 다 맞아야 합니다. 12월에는 한 번도 울리지 않습니다.",
          "systemd always wants both to match. In December the timer never fires.",
        ),
        step(
          month(both, [2027, 1], "runs"),
          "1월에는 1일과 15일이 마침 금요일입니다. 이틀 다 울립니다.",
          "In January the 1st and the 15th happen to be Fridays. It fires on both.",
        ),
      ],
    },
    {
      label: say("첫 금요일, 말일", "First and last days"),
      frames: [
        step(
          month(first, december, "picks"),
          "첫 금요일은 늘 1일과 7일 사이입니다. 그래서 날짜에 01..07 을 적었습니다.",
          "The first Friday is always between the 1st and the 7th, so the date says 01..07.",
        ),
        step(
          month(first, december, "runs"),
          "둘 다 맞는 날은 4일뿐입니다. cron 에서 어렵던 조건이 한 줄이 되었습니다.",
          "Only the 4th matches both. What was hard in cron takes one line here.",
        ),
        step(
          month(last, december, "runs"),
          "물결표는 달의 끝에서 셉니다. ~01 은 끝에서 첫째 날, 곧 마지막 날입니다.",
          "A tilde counts from the end of the month: ~01 is the last day.",
        ),
        step(
          month(last, [2027, 2], "runs"),
          "2월이면 28일입니다. 달의 길이가 달라져도 식은 그대로입니다.",
          "In February that is the 28th. The expression fits months of any length.",
        ),
        step(
          month(last, [2028, 2], "runs"),
          "윤년인 2028년 2월에는 29일을 고릅니다.",
          "In February 2028, a leap year, it picks the 29th.",
        ),
      ],
    },
  ];
}
