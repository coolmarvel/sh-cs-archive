// crontab 한 줄이 도는 때 (OS-012). 첫 시나리오는 cron 처럼 매분 맞춰 보고, 둘째는 사람이 하듯 맞지 않는 칸의
// 다음 값으로 건너뛰며 다음 실행을 찾는다. 두 시나리오가 닿는 시각은 frames.test.ts 가 견준다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { FIELDS, at, check, parseLine, read, runsAt, type Field, type Minute } from "./model";

export const LINE = parseLine("*/15 9-17 * * 1-5");

/** 2026-12-18 은 금요일 */
export const FRIDAY = at(2026, 12, 18, 17, 47);

export interface FieldState {
  /** 지금 견주는 시각. 아직 없으면 null */
  t: Minute | null;
  /** 이 시각의 값이 칸에 들어 있나 */
  ok: Record<Field, boolean> | null;
  runs: boolean;
  /** 건너뛰게 만든 칸 */
  skip: Field | null;
  /** 찾은 실행 시각들 */
  found: Minute[];
  /** 둘째 시나리오인가 */
  search: boolean;
  /** 시계 그림이 가리키는 분. 날을 건너뛸 때 바늘이 여러 바퀴 돌지 않게 12시간 안쪽으로 줄였다 */
  dial: number;
}

/** 맞지 않는 첫 칸과, 그 칸의 다음 값으로 건너뛴 시각. 다 맞으면 null */
export function jump(t: Minute): { field: Field; to: Minute } | null {
  const ok = check(LINE, t);
  const now = read(t);
  // 이 줄은 일과 월이 모두 * 라 날짜는 요일만 본다
  if (!ok.weekday) return { field: "weekday", to: t - now.hour * 60 - now.minute + 24 * 60 };
  if (!ok.hour) {
    const next = [...LINE.values.hour].find((h) => h > now.hour);
    const midnight = t - now.hour * 60 - now.minute;
    return { field: "hour", to: midnight + (next ?? 24) * 60 };
  }
  if (!ok.minute) {
    const next = [...LINE.values.minute].find((m) => m > now.minute);
    return { field: "minute", to: t - now.minute + (next ?? 60) };
  }
  return null;
}

const pad = (n: number) => String(n).padStart(2, "0");
export const clock = (t: Minute) => `${pad(read(t).hour)}:${pad(read(t).minute)}`;

const DAYS: Record<Locale, readonly string[]> = {
  ko: ["일", "월", "화", "수", "목", "금", "토"],
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
};
export const dayName = (locale: Locale, t: Minute) => DAYS[locale][read(t).weekday];

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: FieldState): string {
  const now = s.t === null || !s.ok ? "no time yet" : `${dayName("en", s.t)} ${clock(s.t)}`;
  const off = s.ok ? FIELDS.filter((f) => !s.ok![f]) : [];
  const verdict = s.t === null ? "" : s.runs ? " | runs" : ` | no match: ${off.join(", ")}`;
  const found = s.found.map((t) => `${dayName("en", t)} ${clock(t)}`).join(", ");
  return `*/15 9-17 * * 1-5 | ${now}${verdict}${found ? ` | found ${found}` : ""}`;
}

export function scenarios(locale: Locale): Scenario<FieldState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const HALF_DAY = 12 * 60;
  /** 바늘은 앞으로만 돌고, 한 번에 반나절보다 많이 돌지 않는다 */
  const dials = (frames: Frame<FieldState>[]): Frame<FieldState>[] => {
    let last = frames.find((f) => f.state.t !== null)!.state.t!;
    let dial = last;
    return frames.map((f) => {
      if (f.state.t !== null) {
        dial += (f.state.t - last) % HALF_DAY;
        last = f.state.t;
      }
      return { ...f, state: { ...f.state, dial } };
    });
  };
  const look = (t: Minute, skip: Field | null = null, found: Minute[] = []): FieldState => ({
    t,
    ok: check(LINE, t),
    runs: runsAt(LINE, t),
    skip,
    found,
    search: skip !== null || found.length > 0,
    dial: 0,
  });
  const blank: FieldState = {
    t: null,
    ok: null,
    runs: false,
    skip: null,
    found: [],
    search: false,
    dial: 0,
  };
  const step = (state: FieldState, ko: string, en: string): Frame<FieldState> => ({
    state,
    caption: say(ko, en),
  });

  const monday = at(2026, 12, 21, 9, 0);
  const every: Frame<FieldState>[] = [
    step(
      blank,
      "왼쪽 다섯 칸이 시각이고 마지막이 명령입니다. 평일 9시부터 17시대까지 15분마다라는 뜻입니다.",
      "Five fields for the time, then the command: weekdays, 9:00 to 17:59, every 15 minutes.",
    ),
    step(
      look(at(2026, 12, 18, 17, 45)),
      "cron 은 매분 깨어나 지금 시각을 칸에 견줍니다. 금요일 17:45 는 모두 맞아 돕니다.",
      "cron wakes up every minute and compares. Friday 17:45 matches everywhere, so it runs.",
    ),
    step(
      look(at(2026, 12, 18, 17, 46)),
      "1분 뒤입니다. 46 은 0, 15, 30, 45 에 없습니다. 분이 어긋나 돌지 않습니다.",
      "A minute later. 46 is not among 0, 15, 30 and 45. The minute differs, so it is skipped.",
    ),
    step(
      look(at(2026, 12, 18, 18, 0)),
      "18:00 입니다. 분은 맞지만 시 18 이 9-17 밖입니다.",
      "18:00. The minute matches, but hour 18 is outside 9-17.",
    ),
    step(
      look(at(2026, 12, 19, 9, 0)),
      "토요일 09:00 입니다. 토요일은 6 이라 1-5 밖입니다.",
      "Saturday 09:00. Saturday is 6, outside 1-5.",
    ),
    step(
      look(monday),
      "월요일 09:00 에 모두 맞아 다시 돕니다. cron 은 지난 실행을 기억하지 않고 매분 새로 견줍니다.",
      "Monday 09:00 matches, so it runs again. cron keeps no record of past runs.",
    ),
  ];

  const search: Frame<FieldState>[] = [
    step(
      { ...blank, t: FRIDAY, search: true },
      "지금은 금요일 17:47 입니다. 다음 실행은 언제일까요? 1분씩 세지 않고 찾아봅니다.",
      "It is Friday 17:47. When is the next run? Let us find it without counting minutes.",
    ),
  ];
  const words: Record<string, [string, string]> = {
    "Fri 17:48": [
      "17:48 부터 봅니다. 이 시간에는 남은 분이 없어 18:00 으로 건너뜁니다.",
      "Start at 17:48. No matching minute is left in this hour, so jump to 18:00.",
    ],
    "Fri 18:00": [
      "시 18 이 9-17 밖이고 오늘은 더 없습니다. 내일 00:00 으로 건너뜁니다.",
      "Hour 18 is outside 9-17 and none is left today. Jump to 00:00 tomorrow.",
    ],
    "Sat 00:00": [
      "토요일은 6 이라 맞지 않습니다. 하루를 통째로 건너뜁니다.",
      "Saturday is 6, no match. Skip the whole day.",
    ],
    "Sun 00:00": [
      "일요일은 0 입니다. 역시 하루를 건너뜁니다.",
      "Sunday is 0. Skip this day as well.",
    ],
    "Mon 00:00": [
      "월요일은 맞습니다. 이번에는 시 0 이 맞지 않으니 첫 시인 09:00 으로 갑니다.",
      "Monday matches. Hour 0 does not, so go to the first hour that does, 09:00.",
    ],
  };
  let t = FRIDAY + 1;
  for (let next = jump(t); next; next = jump(t)) {
    const [ko, en] = words[`${dayName("en", t)} ${clock(t)}`];
    search.push(step(look(t, next.field), ko, en));
    t = next.to;
  }
  search.push(
    step(
      look(t, null, [t]),
      "월요일 09:00 은 모두 맞습니다. 여섯 번 만에 다음 실행을 찾았습니다.",
      "Monday 09:00 matches everywhere. Six looks were enough to find the next run.",
    ),
    step(
      look(t, null, [t, t + 15, t + 30]),
      "그다음은 09:15 와 09:30 입니다. 하루의 마지막은 18:00 이 아니라 17:45 입니다.",
      "Then come 09:15 and 09:30. The last run of a day is 17:45, not 18:00.",
    ),
  );
  return [
    { label: say("매분 견주기", "Every minute"), frames: dials(every) },
    { label: say("다음 실행 찾기", "Finding the next run"), frames: dials(search) },
  ];
}
