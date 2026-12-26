// crontab 의 시각 다섯 칸 (OS-012). 데비안 cron 3.0pl1 의 entry.c(칸 읽기)와 cron.c 의 find_jobs(맞춰 보기)를
// cron 장면들이 함께 쓰게 옮겼다. 시각은 시간대 없는 달력 시각이고, 1970년부터 센 분 하나로 나타낸다.

export const FIELDS = ["minute", "hour", "day", "month", "weekday"] as const;
export type Field = (typeof FIELDS)[number];

const RANGE: Record<Field, readonly [number, number]> = {
  minute: [0, 59],
  hour: [0, 23],
  day: [1, 31],
  month: [1, 12],
  weekday: [0, 7],
};

/** 1970년부터 센 분 */
export type Minute = number;

export const at = (y: number, month: number, day: number, hour = 0, minute = 0): Minute =>
  Date.UTC(y, month - 1, day, hour, minute) / 60_000;

/** 그 분의 다섯 칸 값. 요일은 0(일)부터 6(토) */
export function read(t: Minute): Record<Field, number> {
  const d = new Date(t * 60_000);
  return {
    minute: d.getUTCMinutes(),
    hour: d.getUTCHours(),
    day: d.getUTCDate(),
    month: d.getUTCMonth() + 1,
    weekday: d.getUTCDay(),
  };
}

export interface CronLine {
  text: Record<Field, string>;
  values: Record<Field, ReadonlySet<number>>;
}

/** 목록, 범위, 걸음을 푼다. 숫자 하나에 걸음을 붙인 것(5/15)은 cron 도 받지 않는다 */
export function parseField(field: Field, text: string): Set<number> {
  const [low, high] = RANGE[field];
  const values = new Set<number>();
  for (const part of text.split(",")) {
    const [span, step] = part.split("/");
    const [from, to] = span === "*" ? [low, high] : span.split("-").map(Number);
    if (step !== undefined && to === undefined) throw new Error(`bad ${field}: ${text}`);
    if (!(from >= low && (to ?? from) <= high)) throw new Error(`bad ${field}: ${text}`);
    for (let n = from; n <= (to ?? from); n += Number(step ?? 1)) values.add(n);
  }
  // 일요일은 0 과 7 두 가지로 적을 수 있다
  if (field === "weekday" && values.delete(7)) values.add(0);
  return values;
}

export function parseLine(line: string): CronLine {
  const parts = line.trim().split(/\s+/);
  const each = <T>(make: (field: Field, i: number) => T) =>
    Object.fromEntries(FIELDS.map((f, i) => [f, make(f, i)])) as Record<Field, T>;
  return {
    text: each((_, i) => parts[i]),
    values: each((f, i) => parseField(f, parts[i])),
  };
}

/** 칸마다 지금 값이 들어 있나 */
export function check(line: CronLine, t: Minute): Record<Field, boolean> {
  const now = read(t);
  return Object.fromEntries(FIELDS.map((f) => [f, line.values[f].has(now[f])])) as Record<
    Field,
    boolean
  >;
}

/** 일 칸과 요일 칸 가운데 하나만 맞아도 되나. 둘 다 `*` 로 시작하지 않을 때만 그렇다 */
export const eitherDay = (line: CronLine) =>
  !line.text.day.startsWith("*") && !line.text.weekday.startsWith("*");

export function dayMatches(line: CronLine, t: Minute): boolean {
  const ok = check(line, t);
  return eitherDay(line) ? ok.day || ok.weekday : ok.day && ok.weekday;
}

/** 이 분에 명령을 띄우나 */
export function runsAt(line: CronLine, t: Minute): boolean {
  const ok = check(line, t);
  return ok.minute && ok.hour && ok.month && dayMatches(line, t);
}
