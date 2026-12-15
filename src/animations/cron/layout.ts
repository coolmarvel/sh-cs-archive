// cron 과 systemd timer 장면의 배치 두 가지 (viewBox 단위, ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 시나리오마다 그림이 다르다: 다음 실행은 다섯 칸 띠와 결과 줄, 날짜 두 칸은 2026년 12월 달력과 정보 칸, 꺼진 동안은
// 시간 축 위 세 줄. 그림 높이는 세 그림 가운데 가장 긴 것에 맞춰 시나리오를 바꿔도 같다.
// 넓은 배치(640): 띠 다섯을 가로로, 달력 왼쪽과 정보 오른쪽, 줄 이름과 설정을 트랙 위 한 줄로. 좁은 배치(400): 띠를 세로
// 다섯 줄로, 정보를 달력 위로, 줄 이름과 설정을 두 줄로.
// 장면 글자 표와 칩 폭도 여기 둔다(React 없이 배치 검사가 같은 값을 잰다).
import type { Locale } from "@/lib/i18n/config";
import { FIELD_NAMES, fmtTime, type CheckField, type CronState, type FieldName } from "./frames";

/** 글자 폭 어림: 한글 1em, 그 밖 0.6em (다른 장면과 같은 규칙) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

/** 흰 글자 칩 폭 (12px 고정폭, stage-iso-chip-label) */
export const solidChipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;

export interface Band {
  /** 이름표, 원문 기준선 자리 */
  labelX: number;
  labelY: number;
  textX: number;
  textY: number;
  /** 값 띠 */
  bandX: number;
  bandY: number;
  bandW: number;
}

export interface CronLayout {
  w: number;
  h: number;
  narrow: boolean;
  /** 머리 줄: 식 칩(위 끝 y, 높이), 오른쪽 보조 글자 기준선 */
  headY: number;
  headH: number;
  noteY: number;
  next: {
    bands: Record<FieldName, Band>;
    bandH: number;
    /** 후보 이름표와 시각(같은 줄이면 timeX 가 이름표 뒤) */
    candLabelY: number;
    candX: number;
    candY: number;
    chipsX: number;
    chipsY: number;
    detailY: number;
    jumpY: number;
    runsY: number;
    runsRow: number;
    runsW: number;
    bottom: number;
  };
  days: {
    calX: number;
    headTop: number;
    headH: number;
    cellW: number;
    cellH: number;
    /** 범례 두 줄 (일 칸, 요일 칸) */
    legend: { x: number; y: number }[];
    ruleX: number;
    ruleY: number;
    springX: number;
    springY: number;
    resultX: number;
    resultY: number;
    resultRow: number;
    resultW: number;
    bottom: number;
  };
  missed: {
    axisX0: number;
    axisX1: number;
    dateY: number;
    tickTop: number;
    tracks: number[];
    /** 줄 이름과 설정의 기준선: 트랙 위로 얼마 */
    nameDy: number;
    configDy: number;
    /** 이름과 설정이 한 줄이면 설정은 이름 뒤에 */
    configInline: boolean;
    stampDy: number;
    offLabelY: number;
    nowY: number;
    bottom: number;
  };
}

const ROW = 18;

const wide = (): CronLayout => {
  const w = 640;
  const colW = 116;
  const bands = Object.fromEntries(
    FIELD_NAMES.map((n, i) => {
      const x = 12 + i * (colW + 8);
      return [n, { labelX: x, labelY: 46, textX: x, textY: 68, bandX: x, bandY: 76, bandW: colW }];
    }),
  ) as Record<FieldName, Band>;
  const next = {
    bands,
    bandH: 12,
    candLabelY: 120,
    candX: 12,
    candY: 144,
    chipsX: 236,
    chipsY: 128,
    detailY: 166,
    jumpY: 194,
    runsY: 222,
    runsRow: ROW,
    runsW: w - 24,
    bottom: 228,
  };
  const days = {
    calX: 12,
    headTop: 30,
    headH: 18,
    cellW: 50,
    cellH: 38,
    legend: [
      { x: 380, y: 46 },
      { x: 380, y: 68 },
    ],
    ruleX: 380,
    ruleY: 80,
    springX: 380,
    springY: 124,
    resultX: 380,
    resultY: 150,
    resultRow: ROW,
    resultW: w - 12 - 380,
    bottom: 30 + 18 + 5 * 38,
  };
  const tracks = [86, 140, 194];
  const missed = {
    axisX0: 16,
    axisX1: w - 16,
    dateY: 44,
    tickTop: 50,
    tracks,
    nameDy: 14,
    configDy: 14,
    configInline: true,
    stampDy: 20,
    offLabelY: 62,
    nowY: 236,
    bottom: 240,
  };
  const h = Math.max(next.bottom, days.bottom, missed.bottom) + 10;
  return { w, h, narrow: false, headY: 4, headH: 22, noteY: 20, next, days, missed };
};

const narrow = (): CronLayout => {
  const w = 400;
  const bands = Object.fromEntries(
    FIELD_NAMES.map((n, i) => {
      const y0 = 36 + i * 30;
      return [
        n,
        {
          labelX: 8,
          labelY: y0 + 16,
          textX: 96,
          textY: y0 + 17,
          bandX: 168,
          bandY: y0 + 6,
          bandW: w - 8 - 168,
        },
      ];
    }),
  ) as Record<FieldName, Band>;
  const next = {
    bands,
    bandH: 12,
    candLabelY: 212,
    candX: 8,
    candY: 212,
    chipsX: 8,
    chipsY: 224,
    detailY: 262,
    jumpY: 286,
    runsY: 310,
    runsRow: ROW,
    runsW: w - 16,
    bottom: 334,
  };
  const days = {
    calX: 11,
    headTop: 100,
    headH: 16,
    cellW: 54,
    cellH: 34,
    legend: [
      { x: 8, y: 44 },
      { x: 8, y: 62 },
    ],
    ruleX: 8,
    ruleY: 72,
    springX: 204,
    springY: 87,
    resultX: 8,
    resultY: 304,
    resultRow: ROW,
    resultW: w - 16,
    bottom: 330,
  };
  const tracks = [94, 168, 242];
  const missed = {
    axisX0: 16,
    axisX1: w - 16,
    dateY: 44,
    tickTop: 50,
    tracks,
    nameDy: 30,
    configDy: 14,
    configInline: false,
    stampDy: 20,
    offLabelY: 62,
    nowY: 290,
    bottom: 294,
  };
  const h = Math.max(next.bottom, days.bottom, missed.bottom) + 10;
  return { w, h, narrow: true, headY: 4, headH: 22, noteY: 20, next, days, missed };
};

export const WIDE = wide();
export const NARROW = narrow();

/** 띠의 칸 수와 첫 값: 요일은 7 을 0 으로 접어 7칸 */
export const BAND_RANGE: Record<FieldName, readonly [number, number]> = {
  minute: [0, 59],
  hour: [0, 23],
  dom: [1, 31],
  month: [1, 12],
  dow: [0, 6],
};

/** 띠 안에서 값이 든 칸을 이어진 구간으로 묶는다 (요일 7 은 0 으로) */
export function bandRuns(name: FieldName, values: readonly number[]): [number, number][] {
  const [lo, hi] = BAND_RANGE[name];
  const set = new Set(values.map((v) => (name === "dow" && v === 7 ? 0 : v)));
  const out: [number, number][] = [];
  for (let v = lo; v <= hi; v++) {
    if (!set.has(v)) continue;
    const last = out[out.length - 1];
    if (last && last[1] === v - 1) last[1] = v;
    else out.push([v, v]);
  }
  return out;
}

/** 값 v 칸의 왼쪽 끝 x 와 칸 폭 */
export function bandCell(l: CronLayout, name: FieldName, v: number) {
  const b = l.next.bands[name];
  const [lo, hi] = BAND_RANGE[name];
  const cw = b.bandW / (hi - lo + 1);
  return { x: b.bandX + (v - lo) * cw, w: cw };
}

/** 시간 축의 x */
export const timeX = (l: CronLayout, from: number, to: number, t: number) =>
  l.missed.axisX0 + ((t - from) / (to - from)) * (l.missed.axisX1 - l.missed.axisX0);

/** 글자 조각을 폭 안에 왼쪽부터 흘려 넣는다 (줄 번호, x) */
export function flowWords(words: readonly string[], width: number, px: number, gap: number) {
  const out: { row: number; x: number; w: number }[] = [];
  let row = 0;
  let x = 0;
  for (const s of words) {
    const tw = textW(s, px);
    if (x > 0 && x + tw > width) {
      row++;
      x = 0;
    }
    out.push({ row, x, w: tw });
    x += tw + gap;
  }
  return out;
}

// ---------------------------------------------------------------- 장면 글자

export const CRON_SCENE_TEXT = {
  ko: {
    heading: "cron 과 systemd timer: 다음 실행 찾기, 날짜 두 칸, 꺼진 동안 (예시 시각)",
    now: "지금",
    cand: "후보",
    jump: "다음 후보",
    run: "실행",
    runs: "찾은 실행",
    all: "모두",
    hit: "맞음",
    miss: "아님",
    detail: (dom: boolean, dow: boolean, rule: "or" | "and") =>
      `날짜: 일 ${dom ? "맞음" : "아님"}, 요일 ${dow ? "맞음" : "아님"}, ${rule === "or" ? "OR" : "AND"}`,
    reader: { cron: "cron (데비안)", systemd: "systemd, 스프링" },
    legendDom: "일 칸",
    legendDow: "요일 칸",
    starNote: "* 로 시작",
    rule: { or: "OR: 둘 중 하나", and: "AND: 둘 다" },
    spring: "스프링",
    runDays: "도는 날",
    count: (n: number) => `모두 ${n}번`,
    none: "12월에는 없음",
    nextRun: "다음",
    daily: "매일 03:00",
    power: { on: "켜짐", off: "꺼짐" },
    off: "꺼짐",
    dateLabel: (d: number, wd: string) => `${d}일 ${wd}`,
    times: (n: number) => `${n}번`,
    stamp: "stamp",
  },
  en: {
    heading:
      "cron and systemd timers: finding the next run, two day fields, while off (example times)",
    now: "now",
    cand: "candidate",
    jump: "next candidate",
    run: "run",
    runs: "runs found",
    all: "all",
    hit: "ok",
    miss: "no",
    detail: (dom: boolean, dow: boolean, rule: "or" | "and") =>
      `day: dom ${dom ? "ok" : "no"}, dow ${dow ? "ok" : "no"}, ${rule === "or" ? "OR" : "AND"}`,
    reader: { cron: "cron (Debian)", systemd: "systemd, Spring" },
    legendDom: "day of month",
    legendDow: "day of week",
    starNote: "starts with *",
    rule: { or: "OR: either", and: "AND: both" },
    spring: "Spring",
    runDays: "runs on",
    count: (n: number) => `${n} runs`,
    none: "none in December",
    nextRun: "next",
    daily: "daily 03:00",
    power: { on: "on", off: "off" },
    off: "off",
    dateLabel: (d: number, wd: string) => `${wd} ${d}`,
    times: (n: number) => `${n} runs`,
    stamp: "stamp",
  },
} as const;

/** 확인 칩 글자: "월 맞음", "분 아님" 처럼 칸 이름과 결과, 아직 안 본 칸은 이름만.
 * 칩 글자는 고정폭이라 O 와 0 이 비슷해 보여 낱말로 쓴다 */
export const checkChipLabel = (name: string, ok: boolean | null, locale: Locale) =>
  ok === null ? name : `${name} ${ok ? CRON_SCENE_TEXT[locale].hit : CRON_SCENE_TEXT[locale].miss}`;

/** 꺼진 동안 그림의 세로 표시(날짜 경계, 03:00, 꺼진 구간, 지금)는 줄 글자를 가로지르지 않게 트랙 위아래로만 긋는다 */
export const TRACK_MARK = 10;
export const CHECK_ORDER: readonly CheckField[] = ["month", "day", "hour", "minute"];
export const CHIP_GAP = 8;
export const isKo = (locale: Locale) => locale === "ko";

/** 머리 줄 식 칩의 글자: 다음 실행은 crontab 줄, 날짜 두 칸은 지금 보는 식, 꺼진 동안은 "매일 03:00" */
export const headExpr = (s: CronState, locale: Locale) =>
  s.kind === "next" ? s.line : s.kind === "days" ? s.expr : CRON_SCENE_TEXT[locale].daily;

/** 머리 줄 오른쪽 보조 글자 (꺼진 동안은 없음, 전원 칩만) */
export const headNote = (s: CronState, locale: Locale) =>
  s.kind === "next"
    ? `${CRON_SCENE_TEXT[locale].now} ${fmtTime(s.now, locale)}`
    : s.kind === "days"
      ? CRON_SCENE_TEXT[locale].reader[s.reader]
      : "";

/** 축 위 날짜 경계(자정)와 03:00 들 */
export function axisMarks(from: number, to: number) {
  const days: number[] = [];
  const three: number[] = [];
  for (let t = from - (from % 1440); t <= to; t += 1440) {
    if (t >= from) days.push(t);
    if (t + 180 >= from && t + 180 <= to) three.push(t + 180);
  }
  return { days, three };
}
