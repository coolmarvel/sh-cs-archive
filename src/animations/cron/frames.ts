// cron 과 systemd timer 장면의 프레임. 세 시나리오 모두 실제 계산으로 만든다.
// - 다음 실행: crontab 줄 "*/15 9-17 * * 1-5" 를 다섯 칸의 값 집합으로 풀고, 지금(금 17:47) 다음 분부터 칸을 차례로 맞춰
//   본다. 맞지 않는 칸이 나오면 그 칸의 다음 값으로 건너뛴다(분이 안 맞으면 다음 맞는 분, 시가 안 맞으면 다음 맞는 시의 0분,
//   날짜가 안 맞으면 다음 날 0시, 달이 안 맞으면 다음 맞는 달 1일 0시). 결과는 실험의 systemd-analyze calendar 와 스프링
//   CronExpression.next 가 낸 값과 같다(월 09:00, 09:15, 09:30).
// - 날짜 두 칸: 데비안 cron 3.0pl1 의 규칙. 일과 요일 칸이 둘 다 제한돼 있으면 둘 중 하나만 맞아도 되고(OR), 둘 중 하나가 '*'
//   로 시작하면 둘 다 맞아야 한다(AND). "*/2" 처럼 별로 시작하는 칸도 별로 친다(crontab(5) LIMITATIONS). 같은 뜻의
//   systemd OnCalendar 와 스프링 식은 요일과 날짜를 늘 함께 맞춘다(AND). 2026년 12월 달력에 칠한다.
// - 꺼진 동안: 매일 03:00 작업을 cron, systemd timer, Persistent=true timer 셋으로 둔 기계가 수 01:30 에 꺼졌다가 08:20 에
//   켜진다. 켜져 있는 동안의 03:00 에는 셋 다 돌고, 꺼진 동안의 03:00 은 Persistent=true timer 만 켜질 때 따라잡는다
//   (마지막 실행 시각을 적은 stamp 파일과 지금 사이에 돌았어야 할 때가 있으면 곧바로 한 번).
// 시각은 시간대 없는 달력 시각(분 단위 정수)으로 다룬다. 자바로 치면 LocalDateTime 만 쓰는 셈이다.
import type { Frame } from "@/lib/player/player";
import type { Locale } from "@/lib/i18n/config";

export type CronScenario = "next" | "days" | "missed";
export const SCENARIOS: readonly CronScenario[] = ["next", "days", "missed"];
export const SCENARIO_LABELS: Record<Locale, Record<CronScenario, string>> = {
  ko: { next: "다음 실행", days: "날짜 두 칸", missed: "꺼진 동안" },
  en: { next: "Next run", days: "Two day fields", missed: "While off" },
};

// ---------------------------------------------------------------- 달력 시각

/** 1970-01-01 00:00 부터 센 분. 시간대 없음 */
export type Minute = number;

export interface Civil {
  y: number;
  mo: number;
  d: number;
  h: number;
  mi: number;
  /** 0 일요일 ~ 6 토요일 */
  wd: number;
}

/** 그레고리력 날짜를 1970-01-01 부터 센 날 수로 (Howard Hinnant 의 days_from_civil) */
export function daysFromCivil(y: number, m: number, d: number): number {
  const yy = m <= 2 ? y - 1 : y;
  const era = Math.floor(yy / 400);
  const yoe = yy - era * 400;
  const mp = (m + 9) % 12;
  const doy = Math.floor((153 * mp + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

function civilFromDays(z: number): { y: number; mo: number; d: number } {
  const zz = z + 719468;
  const era = Math.floor(zz / 146097);
  const doe = zz - era * 146097;
  const yoe = Math.floor(
    (doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const mo = mp < 10 ? mp + 3 : mp - 9;
  return { y: yoe + era * 400 + (mo <= 2 ? 1 : 0), mo, d };
}

export function toMinute(y: number, mo: number, d: number, h = 0, mi = 0): Minute {
  return daysFromCivil(y, mo, d) * 1440 + h * 60 + mi;
}

export function civil(t: Minute): Civil {
  const days = Math.floor(t / 1440);
  const rest = t - days * 1440;
  const { y, mo, d } = civilFromDays(days);
  // 1970-01-01 은 목요일(4)
  const wd = (((days + 4) % 7) + 7) % 7;
  return { y, mo, d, h: Math.floor(rest / 60), mi: rest % 60, wd };
}

export function daysInMonth(y: number, mo: number): number {
  return daysFromCivil(mo === 12 ? y + 1 : y, mo === 12 ? 1 : mo + 1, 1) - daysFromCivil(y, mo, 1);
}

const WD_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WD_KO = ["일", "월", "화", "수", "목", "금", "토"];
const MO_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n: number) => String(n).padStart(2, "0");

/** 요약 줄과 시험용: "2026-12-18 Fri 17:47" (언어와 상관없음) */
export function iso(t: Minute): string {
  const c = civil(t);
  return `${c.y}-${pad(c.mo)}-${pad(c.d)} ${WD_EN[c.wd]} ${pad(c.h)}:${pad(c.mi)}`;
}

/** 장면 글자: ko "12월 18일 금 17:47", en "Fri Dec 18 17:47" */
export function fmtTime(t: Minute, locale: Locale): string {
  const c = civil(t);
  return locale === "ko"
    ? `${c.mo}월 ${c.d}일 ${WD_KO[c.wd]} ${pad(c.h)}:${pad(c.mi)}`
    : `${WD_EN[c.wd]} ${MO_EN[c.mo - 1]} ${c.d} ${pad(c.h)}:${pad(c.mi)}`;
}

export function weekdayName(wd: number, locale: Locale): string {
  return (locale === "ko" ? WD_KO : WD_EN)[wd];
}

// ---------------------------------------------------------------- crontab 줄

export type FieldName = "minute" | "hour" | "dom" | "month" | "dow";
/** crontab 줄의 칸 차례 */
export const FIELD_NAMES: readonly FieldName[] = ["minute", "hour", "dom", "month", "dow"];
export const FIELD_RANGE: Record<FieldName, readonly [number, number]> = {
  minute: [0, 59],
  hour: [0, 23],
  dom: [1, 31],
  month: [1, 12],
  dow: [0, 7],
};
const NAMES: Partial<Record<FieldName, readonly string[]>> = {
  month: ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"],
  dow: ["sun", "mon", "tue", "wed", "thu", "fri", "sat"],
};

export interface CronField {
  name: FieldName;
  text: string;
  /** 맞는 값 (오름차순, 요일 7 은 0 으로 접음) */
  values: readonly number[];
  /** 첫 글자가 '*' 인가 (데비안 cron 이 날짜 규칙을 고를 때 보는 것) */
  star: boolean;
}

export interface CronLine {
  text: string;
  fields: Record<FieldName, CronField>;
}

function num(name: FieldName, s: string): number {
  const names = NAMES[name];
  const lower = s.toLowerCase();
  if (names && names.includes(lower)) return names.indexOf(lower) + (name === "month" ? 1 : 0);
  if (!/^\d+$/.test(s)) throw new Error(`bad ${name}: ${s}`);
  return Number(s);
}

/** 칸 하나를 값 집합으로. '*', 'a', 'a-b', 끝에 '/n', 쉼표 목록 */
export function parseField(name: FieldName, text: string): CronField {
  const [lo, hi] = FIELD_RANGE[name];
  const set = new Set<number>();
  for (const part of text.split(",")) {
    const [range, stepText] = part.split("/");
    const step = stepText === undefined ? 1 : Number(stepText);
    if (!Number.isInteger(step) || step < 1) throw new Error(`bad ${name}: ${text}`);
    let a: number;
    let b: number;
    if (range === "*") {
      a = lo;
      b = hi;
    } else if (range.includes("-")) {
      const [x, y] = range.split("-");
      a = num(name, x);
      b = num(name, y);
    } else {
      a = num(name, range);
      b = stepText === undefined ? a : hi;
    }
    if (a < lo || b > hi || a > b) throw new Error(`bad ${name}: ${text}`);
    for (let v = a; v <= b; v += step) set.add(name === "dow" && v === 7 ? 0 : v);
  }
  return { name, text, values: [...set].sort((p, q) => p - q), star: text.startsWith("*") };
}

/** 다섯 칸 줄 (명령은 받지 않는다). 칸 수가 다르면 오류 */
export function parseLine(text: string): CronLine {
  const parts = text.trim().split(/\s+/);
  if (parts.length !== 5) throw new Error(`need 5 fields, got ${parts.length}`);
  const fields = {} as Record<FieldName, CronField>;
  FIELD_NAMES.forEach((n, i) => (fields[n] = parseField(n, parts[i])));
  return { text, fields };
}

export type DayRule = "or" | "and";

/** 날짜 규칙: 데비안 cron 은 일과 요일 가운데 하나라도 '*' 로 시작하면 AND, 아니면 OR. "and" 는 systemd, 스프링처럼 늘 AND */
export function dayRule(line: CronLine, semantics: "debian" | "and" = "debian"): DayRule {
  if (semantics === "and") return "and";
  return line.fields.dom.star || line.fields.dow.star ? "and" : "or";
}

export interface DayCheck {
  dom: boolean;
  dow: boolean;
  rule: DayRule;
  ok: boolean;
}

export function checkDay(
  line: CronLine,
  t: Minute,
  semantics: "debian" | "and" = "debian",
): DayCheck {
  const c = civil(t);
  const dom = line.fields.dom.values.includes(c.d);
  const dow = line.fields.dow.values.includes(c.wd);
  const rule = dayRule(line, semantics);
  return { dom, dow, rule, ok: rule === "or" ? dom || dow : dom && dow };
}

export function matches(
  line: CronLine,
  t: Minute,
  semantics: "debian" | "and" = "debian",
): boolean {
  const c = civil(t);
  const f = line.fields;
  return (
    f.minute.values.includes(c.mi) &&
    f.hour.values.includes(c.h) &&
    f.month.values.includes(c.mo) &&
    checkDay(line, t, semantics).ok
  );
}

export type CheckField = "month" | "day" | "hour" | "minute";

export interface SearchStep {
  /** 맞춰 본 후보 시각 */
  at: Minute;
  /** 처음으로 맞지 않은 칸. 모두 맞으면 null */
  failed: CheckField | null;
  /** 칸마다 맞음 여부 (날짜는 규칙을 적용한 결과) */
  ok: Record<CheckField, boolean>;
  day: DayCheck;
  /** 다음 후보. 찾았으면 null */
  jumpTo: Minute | null;
}

const nextIn = (values: readonly number[], v: number) => values.find((x) => x > v);

/** from 다음 분부터 맞는 시각을 찾는다. 맞지 않는 칸에서 그 칸의 다음 값으로 건너뛴다 */
export function searchNext(
  line: CronLine,
  from: Minute,
  semantics: "debian" | "and" = "debian",
): { steps: SearchStep[]; result: Minute } {
  const f = line.fields;
  const steps: SearchStep[] = [];
  let t = from + 1;
  const limit = from + 5 * 366 * 1440;
  while (t <= limit) {
    const c = civil(t);
    const day = checkDay(line, t, semantics);
    const ok: Record<CheckField, boolean> = {
      month: f.month.values.includes(c.mo),
      day: day.ok,
      hour: f.hour.values.includes(c.h),
      minute: f.minute.values.includes(c.mi),
    };
    let failed: CheckField | null = null;
    let jumpTo: Minute | null = null;
    if (!ok.month) {
      failed = "month";
      const m = nextIn(f.month.values, c.mo);
      jumpTo = m === undefined ? toMinute(c.y + 1, f.month.values[0], 1) : toMinute(c.y, m, 1);
    } else if (!ok.day) {
      failed = "day";
      jumpTo = toMinute(c.y, c.mo, c.d) + 1440;
    } else if (!ok.hour) {
      failed = "hour";
      const h = nextIn(f.hour.values, c.h);
      jumpTo = h === undefined ? toMinute(c.y, c.mo, c.d) + 1440 : toMinute(c.y, c.mo, c.d, h);
    } else if (!ok.minute) {
      failed = "minute";
      const m = nextIn(f.minute.values, c.mi);
      jumpTo =
        m === undefined ? toMinute(c.y, c.mo, c.d, c.h) + 60 : toMinute(c.y, c.mo, c.d, c.h, m);
    }
    steps.push({ at: t, failed, ok, day, jumpTo });
    if (failed === null) return { steps, result: t };
    t = jumpTo!;
  }
  throw new Error(`no match within 5 years: ${line.text}`);
}

/** 다음 n 번의 실행 시각 */
export function nextRuns(
  line: CronLine,
  from: Minute,
  n: number,
  semantics: "debian" | "and" = "debian",
): Minute[] {
  const out: Minute[] = [];
  let t = from;
  for (let i = 0; i < n; i++) {
    t = searchNext(line, t, semantics).result;
    out.push(t);
  }
  return out;
}

// ---------------------------------------------------------------- 상태

/** 다음 실행 시나리오 */
export interface NextState {
  kind: "next";
  line: string;
  /** 칸마다 원문과 풀어 쓴 값 */
  fields: { name: FieldName; text: string; values: readonly number[]; star: boolean }[];
  now: Minute;
  candidate: Minute | null;
  ok: Record<CheckField, boolean> | null;
  day: DayCheck | null;
  failed: CheckField | null;
  jumpTo: Minute | null;
  /** 찾은 실행 시각 (차례대로) */
  runs: Minute[];
}

export type CellMark = boolean | null;

export interface DayCell {
  day: number;
  wd: number;
  /** 일 칸에 맞나 (아직 안 칠했으면 null) */
  dom: CellMark;
  dow: CellMark;
  run: CellMark;
}

/** 날짜 두 칸 시나리오 */
export interface DaysState {
  kind: "days";
  /** 지금 보는 식 */
  expr: string;
  /** 식을 읽는 쪽: cron 은 데비안 규칙, systemd 와 spring 은 늘 AND */
  reader: "cron" | "systemd";
  /** 같은 뜻의 스프링 식 (reader systemd 일 때) */
  springExpr: string | null;
  year: number;
  month: number;
  cells: DayCell[];
  rule: DayRule | null;
  domText: string;
  dowText: string;
  domStar: boolean;
  runs: number[];
  /** 이 달에 한 번도 없으면 다음 실행 */
  next: Minute | null;
}

export type Lane = "cron" | "timer" | "persistent";
export const LANES: readonly Lane[] = ["cron", "timer", "persistent"];
export const LANE_CONFIG: Record<Lane, string> = {
  cron: "0 3 * * *",
  timer: "OnCalendar=*-*-* 03:00",
  persistent: "OnCalendar=*-*-* 03:00 + Persistent=true",
};

export interface LaneView {
  lane: Lane;
  runs: Minute[];
  /** 꺼진 동안 돌지 못한 예정 시각 */
  missed: Minute[];
  next: Minute | null;
  /** Persistent=true 의 stamp 파일 수정 시각 */
  stamp: Minute | null;
  /** 이번 단계에 돌았나 */
  ranNow: boolean;
}

/** 꺼진 동안 시나리오 */
export interface MissedState {
  kind: "missed";
  time: Minute;
  power: "on" | "off";
  /** 그림에 그릴 시간 축 */
  axisFrom: Minute;
  axisTo: Minute;
  /** 꺼진 구간 (그린 데까지) */
  offFrom: Minute | null;
  offTo: Minute | null;
  lanes: LaneView[];
  /** 이번 단계의 사건 */
  event:
    | "start"
    | "shutdown"
    | "scheduled"
    | "boot-cron"
    | "boot-timer"
    | "boot-persistent"
    | "daily"
    | "summary";
}

export type CronState = NextState | DaysState | MissedState;

// ---------------------------------------------------------------- 시나리오 1: 다음 실행

export const NEXT_LINE = "*/15 9-17 * * 1-5";
/** 지금: 2026-12-18 금 17:47 */
export const NEXT_NOW = toMinute(2026, 12, 18, 17, 47);

function nextFrames(locale: Locale): Frame<NextState>[] {
  const line = parseLine(NEXT_LINE);
  const fields = FIELD_NAMES.map((n) => ({
    name: n,
    text: line.fields[n].text,
    values: line.fields[n].values,
    star: line.fields[n].star,
  }));
  const base: NextState = {
    kind: "next",
    line: NEXT_LINE,
    fields,
    now: NEXT_NOW,
    candidate: null,
    ok: null,
    day: null,
    failed: null,
    jumpTo: null,
    runs: [],
  };
  const c = NEXT_TEXT[locale];
  const frames: Frame<NextState>[] = [{ state: base, caption: c.intro }];
  const { steps, result } = searchNext(line, NEXT_NOW);
  for (const s of steps) {
    frames.push({
      state: {
        ...base,
        candidate: s.at,
        ok: s.ok,
        day: s.day,
        failed: s.failed,
        jumpTo: s.jumpTo,
        runs: s.failed === null ? [s.at] : [],
      },
      caption: c.step(s, locale),
    });
  }
  const runs = nextRuns(line, NEXT_NOW, 3);
  if (runs[0] !== result) throw new Error("searchNext 와 nextRuns 가 다르다");
  frames.push({
    state: { ...base, candidate: runs[2], ok: null, day: null, failed: null, jumpTo: null, runs },
    caption: c.more(runs, locale),
  });
  return frames;
}

// ---------------------------------------------------------------- 시나리오 2: 날짜 두 칸

export const DAYS_YEAR = 2026;
export const DAYS_MONTH = 12;
export const DAYS_EXPRS = {
  or: "0 12 1,15 * 5",
  star: "0 12 */2 * 5",
  systemd: "Fri *-*-01,15 12:00",
  spring: "0 0 12 1,15 * FRI",
} as const;

function calendar(): DayCell[] {
  const n = daysInMonth(DAYS_YEAR, DAYS_MONTH);
  return Array.from({ length: n }, (_, i) => ({
    day: i + 1,
    wd: civil(toMinute(DAYS_YEAR, DAYS_MONTH, i + 1)).wd,
    dom: null,
    dow: null,
    run: null,
  }));
}

function paint(
  line: CronLine,
  semantics: "debian" | "and",
  what: { dom: boolean; dow: boolean; run: boolean },
): DayCell[] {
  return calendar().map((cell) => {
    const chk = checkDay(line, toMinute(DAYS_YEAR, DAYS_MONTH, cell.day), semantics);
    return {
      ...cell,
      dom: what.dom ? chk.dom : null,
      dow: what.dow ? chk.dow : null,
      run: what.run ? chk.ok : null,
    };
  });
}

function daysFrames(locale: Locale): Frame<DaysState>[] {
  const c = DAYS_TEXT[locale];
  const frames: Frame<DaysState>[] = [];
  const state = (
    expr: string,
    reader: "cron" | "systemd",
    line: CronLine,
    semantics: "debian" | "and",
    what: { dom: boolean; dow: boolean; run: boolean },
    showRule: boolean,
  ): DaysState => {
    const cells = paint(line, semantics, what);
    const runs = what.run ? cells.filter((x) => x.run).map((x) => x.day) : [];
    let next: Minute | null = null;
    if (what.run && runs.length === 0) {
      // 12월에 없으면 1일 0시 직전부터 찾는다 (시와 분은 12:00)
      next = searchNext(line, toMinute(DAYS_YEAR, DAYS_MONTH, 1) - 1, semantics).result;
    }
    return {
      kind: "days",
      expr,
      reader,
      springExpr: reader === "systemd" ? DAYS_EXPRS.spring : null,
      year: DAYS_YEAR,
      month: DAYS_MONTH,
      cells,
      rule: showRule ? dayRule(line, semantics) : null,
      domText: line.fields.dom.text,
      dowText: line.fields.dow.text,
      domStar: line.fields.dom.star,
      runs,
      next,
    };
  };
  const a = parseLine(DAYS_EXPRS.or);
  const none = { dom: false, dow: false, run: false };
  frames.push({ state: state(DAYS_EXPRS.or, "cron", a, "debian", none, false), caption: c.introA });
  const s1 = state(
    DAYS_EXPRS.or,
    "cron",
    a,
    "debian",
    { dom: true, dow: false, run: false },
    false,
  );
  frames.push({ state: s1, caption: c.domA(s1.cells.filter((x) => x.dom).map((x) => x.day)) });
  const s2 = state(DAYS_EXPRS.or, "cron", a, "debian", { dom: true, dow: true, run: false }, false);
  frames.push({ state: s2, caption: c.dowA(s2.cells.filter((x) => x.dow).map((x) => x.day)) });
  const s3 = state(DAYS_EXPRS.or, "cron", a, "debian", { dom: true, dow: true, run: true }, true);
  frames.push({ state: s3, caption: c.runA(s3.runs) });

  const b = parseLine(DAYS_EXPRS.star);
  const s4 = state(
    DAYS_EXPRS.star,
    "cron",
    b,
    "debian",
    { dom: true, dow: true, run: false },
    true,
  );
  frames.push({ state: s4, caption: c.introB });
  const s5 = state(DAYS_EXPRS.star, "cron", b, "debian", { dom: true, dow: true, run: true }, true);
  frames.push({ state: s5, caption: c.runB(s5.runs) });

  // systemd 의 "Fri *-*-01,15 12:00" 은 cron 칸으로 쓰면 "0 12 1,15 * 5" 와 같은 집합이고, 규칙만 늘 AND 다
  const s6 = state(
    DAYS_EXPRS.systemd,
    "systemd",
    a,
    "and",
    { dom: true, dow: true, run: true },
    true,
  );
  frames.push({ state: s6, caption: c.runC(s6.runs, s6.next, locale) });
  return frames;
}

// ---------------------------------------------------------------- 시나리오 3: 꺼진 동안

export const MISSED_DAILY = parseLine("0 3 * * *");
/** 화 2026-12-15 23:00 부터 그린다 */
export const MISSED_START = toMinute(2026, 12, 15, 23, 0);
/** 수 01:30 에 꺼지고 08:20 에 켜진다 */
export const MISSED_OFF = toMinute(2026, 12, 16, 1, 30);
export const MISSED_ON = toMinute(2026, 12, 16, 8, 20);
/** 마지막으로 돈 때: 화 03:00 */
export const MISSED_LAST = toMinute(2026, 12, 15, 3, 0);
export const MISSED_AXIS = { from: toMinute(2026, 12, 15, 0, 0), to: toMinute(2026, 12, 17, 6, 0) };

/** 셋 모두 같은 매일 03:00 을 쓰는 작은 시뮬레이터 */
class Machine {
  time: Minute = MISSED_START;
  power: "on" | "off" = "on";
  lanes: Record<Lane, LaneView>;

  constructor() {
    const first = searchNext(MISSED_DAILY, MISSED_START).result;
    const mk = (lane: Lane): LaneView => ({
      lane,
      runs: [MISSED_LAST],
      missed: [],
      next: first,
      stamp: lane === "persistent" ? MISSED_LAST : null,
      ranNow: false,
    });
    this.lanes = { cron: mk("cron"), timer: mk("timer"), persistent: mk("persistent") };
  }

  private clearNow() {
    for (const l of LANES) this.lanes[l].ranNow = false;
  }

  private run(lane: Lane) {
    const v = this.lanes[lane];
    v.runs = [...v.runs, this.time];
    v.ranNow = true;
    if (lane === "persistent") v.stamp = this.time;
  }

  shutdown(at: Minute) {
    this.clearNow();
    this.time = at;
    this.power = "off";
    for (const l of LANES) this.lanes[l].next = null;
  }

  /** 꺼진 동안 예정 시각이 지나간다 */
  passScheduled(at: Minute) {
    this.clearNow();
    if (this.power !== "off" || !matches(MISSED_DAILY, at))
      throw new Error("꺼진 동안의 예정 시각이 아니다");
    this.time = at;
    for (const l of LANES) this.lanes[l].missed = [...this.lanes[l].missed, at];
  }

  /** 켜지며 lane 하나가 시작한다. cron 과 보통 timer 는 다음 예정만 정하고, Persistent=true 는 stamp 와 지금 사이를 본다 */
  boot(at: Minute, lane: Lane): boolean {
    this.clearNow();
    this.time = at;
    this.power = "on";
    const v = this.lanes[lane];
    let caught = false;
    if (lane === "persistent" && v.stamp !== null) {
      const due = searchNext(MISSED_DAILY, v.stamp).result;
      if (due <= at) {
        this.run(lane);
        caught = true;
      }
    }
    v.next = searchNext(MISSED_DAILY, at).result;
    return caught;
  }

  /** 켜져 있는 동안 다음 예정 시각까지 간다: 셋 다 돈다 */
  daily() {
    this.clearNow();
    const at = Math.min(...LANES.map((l) => this.lanes[l].next!));
    if (!matches(MISSED_DAILY, at)) throw new Error("예정 시각이 아니다");
    this.time = at;
    for (const l of LANES) {
      this.run(l);
      this.lanes[l].next = searchNext(MISSED_DAILY, at).result;
    }
  }

  snapshot(event: MissedState["event"], offFrom: Minute | null, offTo: Minute | null): MissedState {
    return {
      kind: "missed",
      time: this.time,
      power: this.power,
      axisFrom: MISSED_AXIS.from,
      axisTo: MISSED_AXIS.to,
      offFrom,
      offTo,
      lanes: LANES.map((l) => ({
        ...this.lanes[l],
        runs: [...this.lanes[l].runs],
        missed: [...this.lanes[l].missed],
      })),
      event,
    };
  }
}

function missedFrames(locale: Locale): Frame<MissedState>[] {
  const c = MISSED_TEXT[locale];
  const m = new Machine();
  const frames: Frame<MissedState>[] = [];
  frames.push({ state: m.snapshot("start", null, null), caption: c.start });
  m.shutdown(MISSED_OFF);
  frames.push({ state: m.snapshot("shutdown", MISSED_OFF, null), caption: c.shutdown });
  const due = searchNext(MISSED_DAILY, MISSED_OFF).result;
  if (due >= MISSED_ON) throw new Error("꺼진 구간에 예정 시각이 없다");
  m.passScheduled(due);
  frames.push({ state: m.snapshot("scheduled", MISSED_OFF, null), caption: c.scheduled });
  m.boot(MISSED_ON, "cron");
  frames.push({ state: m.snapshot("boot-cron", MISSED_OFF, MISSED_ON), caption: c.bootCron });
  m.boot(MISSED_ON, "timer");
  frames.push({ state: m.snapshot("boot-timer", MISSED_OFF, MISSED_ON), caption: c.bootTimer });
  const caught = m.boot(MISSED_ON, "persistent");
  if (!caught) throw new Error("Persistent=true 가 따라잡지 않았다");
  frames.push({
    state: m.snapshot("boot-persistent", MISSED_OFF, MISSED_ON),
    caption: c.bootPersistent,
  });
  m.daily();
  frames.push({ state: m.snapshot("daily", MISSED_OFF, MISSED_ON), caption: c.daily });
  const s = m.snapshot("summary", MISSED_OFF, MISSED_ON);
  for (const l of s.lanes) l.ranNow = false;
  frames.push({
    state: s,
    caption: c.summary(s.lanes.map((l) => l.runs.length)),
  });
  return frames;
}

// ---------------------------------------------------------------- 진입점

export function cronFrames(scenario: CronScenario, locale: Locale): Frame<CronState>[] {
  if (scenario === "next") return nextFrames(locale);
  if (scenario === "days") return daysFrames(locale);
  return missedFrames(locale);
}

/** 장면 aria-label 과 e2e 에 쓰는 한 줄 요약 (언어와 상관없음) */
export function stateLine(s: CronState): string {
  if (s.kind === "next") {
    const parts = [`line ${s.line}`, `now ${iso(s.now)}`];
    if (s.candidate !== null && s.ok) {
      parts.push(`cand ${iso(s.candidate)}`);
      parts.push(s.failed ? `fail ${s.failed} -> ${iso(s.jumpTo!)}` : "match");
    }
    if (s.runs.length) parts.push(`runs ${s.runs.map(iso).join(", ")}`);
    return parts.join("; ");
  }
  if (s.kind === "days") {
    const marked = (k: "dom" | "dow") => s.cells.filter((x) => x[k]).map((x) => x.day);
    const parts = [`${s.reader} ${s.expr}`];
    if (s.cells.some((x) => x.dom !== null)) parts.push(`dom ${marked("dom").join(",") || "-"}`);
    if (s.cells.some((x) => x.dow !== null)) parts.push(`dow ${marked("dow").join(",") || "-"}`);
    if (s.rule) parts.push(`rule ${s.rule}`);
    if (s.cells.some((x) => x.run !== null)) parts.push(`runs ${s.runs.join(",") || "-"}`);
    if (s.next !== null) parts.push(`next ${iso(s.next)}`);
    return parts.join("; ");
  }
  const parts = [`t ${iso(s.time)}`, `power ${s.power}`];
  for (const l of s.lanes) {
    const last = l.runs[l.runs.length - 1];
    parts.push(
      `${l.lane} runs ${l.runs.length} last ${iso(last).slice(5)}${l.next !== null ? ` next ${iso(l.next).slice(5)}` : ""}${l.stamp !== null ? ` stamp ${iso(l.stamp).slice(5)}` : ""}`,
    );
  }
  return parts.join("; ");
}

// ---------------------------------------------------------------- 문구

/** 장면의 칸 이름표: 다섯 칸(위쪽 줄)과 맞춰 보는 네 칸(아래쪽 결과) */
export const FIELD_LABELS: Record<Locale, Record<FieldName, string>> = {
  ko: { minute: "분", hour: "시", dom: "일", month: "월", dow: "요일" },
  en: { minute: "minute", hour: "hour", dom: "day of month", month: "month", dow: "day of week" },
};
export const CHECK_LABELS: Record<Locale, Record<CheckField, string>> = {
  ko: { month: "월", day: "날짜", hour: "시", minute: "분" },
  en: { month: "month", day: "day", hour: "hour", minute: "minute" },
};
/** 꺼진 동안 시나리오의 줄 이름표 */
export const LANE_LABELS: Record<Locale, Record<Lane, string>> = {
  ko: { cron: "cron", timer: "timer", persistent: "timer + Persistent" },
  en: { cron: "cron", timer: "timer", persistent: "timer + Persistent" },
};

const NEXT_TEXT: Record<
  Locale,
  {
    intro: string;
    step: (s: SearchStep, locale: Locale) => string;
    more: (runs: Minute[], locale: Locale) => string;
  }
> = {
  ko: {
    intro:
      "crontab 줄 */15 9-17 * * 1-5 를 풀면 분은 0, 15, 30, 45, 시는 9 부터 17 까지, 일과 월은 모두, 요일은 1 부터 5 까지, 곧 월요일부터 금요일입니다. 지금은 12월 18일 금요일 17:47 입니다. 맞지 않는 칸은 그 칸의 다음 값으로 건너뛰며 다음 실행을 찾습니다.",
    step: (s, locale) => {
      const at = fmtTime(s.at, locale);
      if (s.failed === null)
        return `${at}: 월, 날짜, 시, 분이 모두 맞습니다. 다음 실행은 ${at} 입니다. 실험에서 systemd-analyze calendar 와 스프링 CronExpression.next 도 같은 시각을 냈습니다.`;
      const to = fmtTime(s.jumpTo!, locale);
      const c = civil(s.at);
      const sameDay = civil(s.jumpTo!).d === c.d;
      if (s.failed === "minute")
        return `후보 ${at}: 월, 날짜, 시는 맞습니다. 분 칸 0, 15, 30, 45 에는 ${c.mi}분이 없고, 이 시간 안에 남은 맞는 분도 없습니다. 다음 후보는 다음 시의 0분, ${to} 입니다.`;
      if (s.failed === "hour")
        return sameDay
          ? `후보 ${at}: 날짜는 맞지만 시 칸 9 부터 17 까지에 ${c.h}시가 없습니다. 오늘 처음 맞는 시의 0분, ${to} 부터 다시 봅니다.`
          : `후보 ${at}: 시 칸 9 부터 17 까지에 ${c.h}시가 없고 오늘 남은 맞는 시도 없습니다. 다음 후보는 다음 날 0시, ${to} 입니다.`;
      if (s.failed === "day")
        return `후보 ${at}: 일 칸이 * 로 시작하므로 날짜는 요일 칸까지 맞아야 합니다. ${weekdayName(c.wd, "ko")}요일은 요일 칸 1 부터 5 까지에 없습니다. 다음 후보는 다음 날 0시, ${to} 입니다.`;
      return `후보 ${at}: 월 칸에 맞지 않습니다. 다음 후보는 ${to} 입니다.`;
    },
    more: (runs, locale) =>
      `같은 방법으로 그다음 실행도 구합니다: ${runs.map((r) => fmtTime(r, locale)).join(", ")}. 주말 이틀은 통째로 건너뜁니다. 17시는 9-17 에 들어 있으므로 17:45 까지 돕니다.`,
  },
  en: {
    intro:
      "The crontab line */15 9-17 * * 1-5 expands to minutes 0, 15, 30, 45; hours 9 through 17; every day of month and month; days of week 1 through 5, Monday to Friday. It is now Friday, December 18, 17:47. To find the next run, jump to the next value of whichever field does not match.",
    step: (s, locale) => {
      const at = fmtTime(s.at, locale);
      if (s.failed === null)
        return `${at}: month, day, hour and minute all match, so the next run is ${at}. In the lab, systemd-analyze calendar and Spring's CronExpression.next gave the same time.`;
      const to = fmtTime(s.jumpTo!, locale);
      const c = civil(s.at);
      const sameDay = civil(s.jumpTo!).d === c.d;
      if (s.failed === "minute")
        return `Candidate ${at}: month, day and hour match, but minute ${c.mi} is not 0, 15, 30 or 45, and no later minute in this hour matches. The next candidate is minute 0 of the next hour, ${to}.`;
      if (s.failed === "hour")
        return sameDay
          ? `Candidate ${at}: the day matches, but hour ${c.h} is not within 9 to 17. Continue from minute 0 of the first matching hour today, ${to}.`
          : `Candidate ${at}: hour ${c.h} is not within 9 to 17 and no matching hour is left today. The next candidate is midnight of the next day, ${to}.`;
      if (s.failed === "day")
        return `Candidate ${at}: the day-of-month field starts with *, so the day must also match the day-of-week field. ${weekdayName(c.wd, "en")} (${c.wd}) is not within 1 to 5. The next candidate is midnight of the next day, ${to}.`;
      return `Candidate ${at}: the month does not match. The next candidate is ${to}.`;
    },
    more: (runs, locale) =>
      `The same way gives the runs after it: ${runs.map((r) => fmtTime(r, locale)).join(", ")}. The whole weekend is skipped. Hour 17 is inside 9-17, so runs continue until 17:45.`,
  },
};

const list = (xs: number[]) => xs.join(", ");

const DAYS_TEXT: Record<
  Locale,
  {
    introA: string;
    domA: (days: number[]) => string;
    dowA: (days: number[]) => string;
    runA: (days: number[]) => string;
    introB: string;
    runB: (days: number[]) => string;
    runC: (days: number[], next: Minute | null, locale: Locale) => string;
  }
> = {
  ko: {
    introA:
      "0 12 1,15 * 5 는 날짜를 두 칸으로 적었습니다. 일 칸은 1,15, 요일 칸은 금요일을 뜻하는 5 입니다. 둘 다 * 가 아니므로 데비안 cron 은 둘 중 하나만 맞아도 돌립니다. 2026년 12월 달력에 칠해 봅니다.",
    domA: (days) => `일 칸 1,15 에 맞는 날: ${list(days)}일.`,
    dowA: (days) => `요일 칸 5 에 맞는 날, 곧 금요일: ${list(days)}일.`,
    runA: (days) =>
      `둘 중 하나라도 맞으면 도는 OR 규칙입니다: ${list(days)}일, 모두 ${days.length}번. "1일과 15일 가운데 금요일" 이 아니라 "1일, 15일, 그리고 모든 금요일" 입니다. 실험에서도 금요일인 4일과 화요일인 15일에 돌고, 화요일인 8일에는 돌지 않았습니다.`,
    introB:
      "0 12 */2 * 5 는 일 칸이 */2 라 1, 3, 5 처럼 홀수 날을 고릅니다. 이 cron 은 칸이 제한됐는지를 첫 글자가 * 인지로만 가리므로, */2 는 * 로 치고 두 칸을 모두 맞춰야 합니다. AND 규칙입니다.",
    runB: (days) =>
      `홀수 날이면서 금요일인 날만 돕니다: ${list(days)}일. POSIX 대로라면 홀수 날과 모든 금요일에 돌았을 것입니다. 실험에서 짝수 날인 금요일 12월 4일에는 돌지 않고, 홀수 날인 금요일 11일에는 돌았습니다.`,
    runC: (days, next, locale) =>
      days.length
        ? `systemd 의 Fri *-*-01,15 12:00, 그리고 스프링의 0 0 12 1,15 * FRI 는 요일과 날짜를 함께 맞춥니다. AND 규칙이라 ${list(days)}일에 돕니다.`
        : `systemd 와 스프링은 같은 칸이라도 요일과 날짜를 늘 함께 맞추는 AND 규칙입니다. 12월의 1일과 15일은 화요일이라 이 달에는 돌지 않고, 다음은 ${fmtTime(next!, locale)} 입니다. 실험의 systemd-analyze calendar 와 CronExpression.next 도 같은 시각을 냈습니다.`,
  },
  en: {
    introA:
      "0 12 1,15 * 5 gives the day in two fields: day of month 1,15 and day of week 5 (Fri). Neither is *, so Debian cron runs the job when either one matches. Let's paint the December 2026 calendar.",
    domA: (days) => `Days matching day of month 1,15: ${list(days)}.`,
    dowA: (days) => `Days matching day of week 5, that is, Fridays: ${list(days)}.`,
    runA: (days) =>
      `It runs on days where either matches (OR): ${list(days)}, ${days.length} runs in all. Not "the 1st and 15th when they are Fridays" but "the 1st, the 15th and every Friday". In the lab it also ran at noon on December 4 (Fri) and 15 (Tue) and not on the 8th (Tue).`,
    introB:
      "In 0 12 */2 * 5 the day-of-month field */2 picks odd days such as 1, 3 and 5. This cron decides whether a field is restricted only by whether its first character is *, so */2 counts as * and both fields must match (AND).",
    runB: (days) =>
      `It runs only on days that are odd and Fridays: ${list(days)}. Under POSIX it would have run on odd days and on every Friday. In the lab it did not run on December 4 (Fri, even) and did run on the 11th (Fri, odd).`,
    runC: (days, next, locale) =>
      days.length
        ? `systemd's Fri *-*-01,15 12:00 and Spring's 0 0 12 1,15 * FRI match day of week and date together (AND): ${list(days)}.`
        : `systemd and Spring always match day of week and date together (AND), even with the same fields. December 1 and 15 are Tuesdays, so it never runs this month; the next run is ${fmtTime(next!, locale)}. In the lab, systemd-analyze calendar and CronExpression.next agreed.`,
  },
};

const MISSED_TEXT: Record<
  Locale,
  {
    start: string;
    shutdown: string;
    scheduled: string;
    bootCron: string;
    bootTimer: string;
    bootPersistent: string;
    daily: string;
    summary: (counts: number[]) => string;
  }
> = {
  ko: {
    start:
      "매일 03:00 에 돌 작업을 세 가지로 걸어 둔 기계입니다. 위에서부터 crontab 줄, systemd timer, 그 timer 에 Persistent=true 를 더한 것입니다. 셋 다 15일 화요일 03:00 에 마지막으로 돌았고, Persistent=true 쪽은 그 시각을 stamp 파일에 적어 두었습니다.",
    shutdown: "16일 수요일 01:30 에 기계가 꺼집니다. cron 데몬도, timer 들도 멈춥니다.",
    scheduled:
      "시각은 03:00 입니다. 기계가 꺼져 있으니 아무것도 돌지 않습니다. 셋 모두 이번 실행을 놓쳤습니다.",
    bootCron:
      "08:20 에 기계가 켜지고 cron 데몬이 시작합니다. cron 은 꺼져 있던 동안을 돌아보지 않고 다음 날 03:00 까지 기다립니다. 실험에서도 꺼진 동안의 실행은 저널에 남지 않았습니다.",
    bootTimer:
      "Persistent= 가 없는 timer 도 시작합니다. 놓친 실행은 따로 하지 않고, 다음 예정 시각은 17일 03:00 입니다.",
    bootPersistent:
      "Persistent=true 인 timer 는 stamp 파일에 적힌 시각부터 지금 사이를 봅니다. 그사이 16일 03:00 의 실행이 빠졌으므로 곧바로 한 번 돌리고, stamp 는 이제 08:20 입니다. 실험에서도 켜지자마자 돌았습니다.",
    daily: "17일 목요일 03:00 에는 셋 다 켜져 있으므로 모두 제시간에 돕니다.",
    summary: (n) =>
      `이틀 동안 cron ${n[0]}번, timer ${n[1]}번, Persistent=true timer ${n[2]}번 돌았습니다. 백업이나 정산처럼 꺼져 있던 날의 일을 빠뜨리면 안 되는 작업은 Persistent=true 를 쓰고, cron 이라면 anacron 같은 따로 된 도구가 필요합니다.`,
  },
  en: {
    start:
      "A machine with a daily 03:00 job set up three ways. From the top: a crontab line, a systemd timer, and the same timer with Persistent=true. All three last ran at 03:00 on Tuesday the 15th, and the Persistent=true one recorded that time in its stamp file.",
    shutdown:
      "At 01:30 on Wednesday the 16th the machine powers off. The cron daemon and the timers stop.",
    scheduled: "03:00 passes. The machine is off, so nothing runs. All three missed this run.",
    bootCron:
      "At 08:20 the machine boots and the cron daemon starts. cron does not look back at the time it was off; it waits for the next 03:00. In the lab, too, the journal showed no run for the time the machine was off.",
    bootTimer:
      "The timer without Persistent= also starts and picks the next elapse, 03:00 on the 17th. It does not make up the missed run.",
    bootPersistent:
      "The Persistent=true timer finds a time it should have run (03:00 on the 16th) between its stamp file (03:00 on the 15th) and now, so it runs once right away. The stamp becomes 08:20. In the lab, too, it ran right after boot.",
    daily: "At 03:00 on Thursday the 17th all three are up, so all of them run on time.",
    summary: (n) =>
      `Over two days cron ran ${n[0]} times, the timer ${n[1]} times and the Persistent=true timer ${n[2]} times. For jobs that must not skip a day the machine was off (backups, settlements), use Persistent=true; with cron you need a separate tool such as anacron.`,
  },
};

export const CRON_CAPTIONS = { NEXT_TEXT, DAYS_TEXT, MISSED_TEXT };
