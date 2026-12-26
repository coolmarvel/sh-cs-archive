// systemd 의 달력 식 (OS-012). systemd 262 의 systemd.time(7) 과 calendarspec.c 를 장면에 쓰는 만큼 옮겼다:
// 요일, 년-월-일, 시:분:초, 목록(,)과 범위(..)와 걸음(/), 달 끝에서 세는 날(~), 줄임말.
// 시각은 초를 뺀 분으로 세고, cron 장면의 달력 계산(crontab-five-fields/model.ts)을 함께 쓴다.
import { at, read, type Minute } from "../crontab-five-fields/model";

/** 값 하나, 범위, 걸음. to 도 step 도 없으면 그 값뿐이다 */
interface Part {
  from: number;
  to?: number;
  step?: number;
}

/** null 은 별(모든 값) */
type Chain = Part[] | null;

export interface CalendarSpec {
  /** 월(0)부터 일(6)까지. 적지 않았으면 null */
  weekdays: ReadonlySet<number> | null;
  year: Chain;
  month: Chain;
  day: Chain;
  /** 날을 달의 끝에서 센다 (~) */
  fromEnd: boolean;
  hour: Chain;
  minute: Chain;
  second: Chain;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const SHORTHAND: Record<string, string> = {
  minutely: "*-*-* *:*:00",
  hourly: "*-*-* *:00:00",
  daily: "*-*-* 00:00:00",
  weekly: "Mon *-*-* 00:00:00",
  monthly: "*-*-01 00:00:00",
  quarterly: "*-01,04,07,10-01 00:00:00",
  semiannually: "*-01,07-01 00:00:00",
  yearly: "*-01-01 00:00:00",
  annually: "*-01-01 00:00:00",
};

function parseWeekdays(text: string): Set<number> {
  const day = (name: string) => {
    const i = WEEKDAYS.findIndex((w) => w.toLowerCase() === name.slice(0, 3).toLowerCase());
    if (i < 0) throw new Error(`bad weekday: ${name}`);
    return i;
  };
  const days = new Set<number>();
  for (const part of text.split(",").filter(Boolean)) {
    const [from, to = from] = part.split("..").map(day);
    for (let i = from; i <= to; i++) days.add(i);
  }
  return days;
}

/** 별에는 걸음을 붙일 수 없다. crontab 의 별표와 빗금 15 는 여기서 0/15 로 적는다 */
function parseChain(text: string): Chain {
  if (text === "*") return null;
  return text.split(",").map((part) => {
    const m = /^(\d+)(?:\.\.(\d+))?(?:\/(\d+))?$/.exec(part);
    if (!m) throw new Error(`bad component: ${part}`);
    const [from, to, step] = m.slice(1).map((n) => (n === undefined ? undefined : Number(n)));
    return { from: from!, to, step };
  });
}

export function parseSpec(text: string): CalendarSpec {
  const words = (SHORTHAND[text] ?? text).trim().split(/\s+/);
  const weekdays = /^[a-z]/i.test(words[0]) ? parseWeekdays(words.shift()!) : null;
  const time = words.at(-1)?.includes(":") ? words.pop()! : "00:00:00";
  const date = words.shift() ?? "*-*-*";
  if (words.length > 0) throw new Error(`bad expression: ${text}`);
  const fromEnd = date.includes("~");
  const parts = date.split(/[-~]/);
  if (parts.length === 2) parts.unshift("*");
  const [hour, minute, second = "00"] = time.split(":");
  return {
    weekdays,
    year: parseChain(parts[0]),
    month: parseChain(parts[1]),
    day: parseChain(parts[2]),
    fromEnd,
    hour: parseChain(hour),
    minute: parseChain(minute),
    second: parseChain(second),
  };
}

function printChain(chain: Chain, width = 2): string {
  if (!chain) return "*";
  const two = (n: number) => `${n}`.padStart(width, "0");
  return [...chain]
    .sort((a, b) => a.from - b.from)
    .map(
      ({ from, to, step }) =>
        two(from) + (to === undefined ? "" : `..${two(to)}`) + (step ? `/${step}` : ""),
    )
    .join(",");
}

/** systemd-analyze calendar 의 Normalized form */
export function normalized(spec: CalendarSpec): string {
  const runs: number[][] = [];
  for (const d of [...(spec.weekdays ?? [])].sort((a, b) => a - b)) {
    if (runs.at(-1)?.at(-1) === d - 1) runs.at(-1)!.push(d);
    else runs.push([d]);
  }
  const weekdays = runs
    .map((run) =>
      run.length > 2
        ? `${WEEKDAYS[run[0]]}..${WEEKDAYS[run.at(-1)!]}`
        : run.map((d) => WEEKDAYS[d]).join(","),
    )
    .join(",");
  const date = `${printChain(spec.year, 4)}-${printChain(spec.month)}${spec.fromEnd ? "~" : "-"}${printChain(spec.day)}`;
  const time = [spec.hour, spec.minute, spec.second].map((c) => printChain(c)).join(":");
  return `${weekdays ? `${weekdays} ` : ""}${date} ${time}`;
}

function has(chain: Chain, value: number): boolean {
  return (
    !chain ||
    chain.some(({ from, to, step }) =>
      to === undefined && step === undefined
        ? value === from
        : value >= from && value <= (to ?? Infinity) && (value - from) % (step ?? 1) === 0,
    )
  );
}

const DAY = 24 * 60;
export const daysIn = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();

/** 요일이 맞나. 적지 않았으면 늘 맞는다 */
export const weekdayMatches = (spec: CalendarSpec, t: Minute) =>
  !spec.weekdays || spec.weekdays.has((read(t).weekday + 6) % 7);

/** 년-월-일이 맞나 */
export function dateMatches(spec: CalendarSpec, t: Minute): boolean {
  const { day, month } = read(t);
  const year = new Date(t * 60_000).getUTCFullYear();
  if (!has(spec.year, year) || !has(spec.month, month)) return false;
  if (!spec.fromEnd) return has(spec.day, day);
  // ~03 은 끝에서 셋째 날, ~07/1 은 끝에서 일곱째 날부터 하루씩
  const last = daysIn(year, month);
  return has(
    spec.day?.map(({ from, to, step }) => ({
      from: last - from + 1,
      to: to === undefined ? undefined : last - to + 1,
      step,
    })) ?? null,
    day,
  );
}

/** 요일과 날짜는 늘 둘 다 맞아야 한다 */
export const dayMatches = (spec: CalendarSpec, t: Minute) =>
  weekdayMatches(spec, t) && dateMatches(spec, t);

/** after 보다 뒤인 첫 때. 다섯 해 안에 없으면 null */
export function nextElapse(spec: CalendarSpec, after: Minute): Minute | null {
  for (let day = after - (after % DAY), n = 0; n < 5 * 366; day += DAY, n++) {
    if (!dayMatches(spec, day)) continue;
    for (let m = 0; m < DAY; m++) {
      if (day + m <= after) continue;
      if (has(spec.hour, Math.floor(m / 60)) && has(spec.minute, m % 60)) return day + m;
    }
  }
  return null;
}

/** 그 달에서 식의 날짜 조건에 맞는 날들 */
export const daysOf = (year: number, month: number, match: (t: Minute) => boolean): number[] =>
  Array.from({ length: daysIn(year, month) }, (_, i) => i + 1).filter((d) =>
    match(at(year, month, d)),
  );

/** systemd 가 시각을 찍는 모양: Mon 2026-12-21 09:00:00 */
export function stamp(t: Minute): string {
  const date = new Date(t * 60_000).toISOString();
  return `${WEEKDAYS[(read(t).weekday + 6) % 7]} ${date.slice(0, 10)} ${date.slice(11, 19)}`;
}
