// systemd 장면의 배치 두 가지 (ADR-0008). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 넓은 배치(640): 맨 위 명령 줄, 머리글이 있는 유닛 표(유닛마다 한 줄), 시나리오별 덧칸(의존 칩, 시작 횟수 띠,
// cgroup 과 멈춤 기다림 막대), 맨 아래 이번 단계의 저널.
// 좁은 배치(400): 유닛을 두 줄 카드로 쌓고(머리글 대신 칸 앞에 흐린 이름), 덧칸과 저널을 아래로. 저널 줄은 낱말
// 사이에서 접는다.
import type { SystemdScenario } from "./frames";

export type ColKey = "name" | "active" | "sub" | "job" | "pid" | "restarts";
export interface Col {
  key: ColKey;
  w: number;
}

export interface SystemdLayout {
  w: number;
  narrow: boolean;
  /** 바깥 여백 (왼쪽, 오른쪽) */
  pad: number;
  cmdY: number;
  cmdH: number;
  /** 명령 줄 안: 시각의 왼쪽, 명령 글자의 왼쪽 */
  timeX: number;
  cmdTextX: number;
  /** 유닛 표. 넓은 배치는 머리글 한 줄, 좁은 배치는 머리글 없음 */
  header: boolean;
  headY: number;
  tableY: number;
  lineH: number;
  cellH: number;
  /** 카드(유닛 하나) 사이 틈 */
  cardGap: number;
  lines: Record<SystemdScenario, Col[][]>;
  /** 덧칸이 표 아래에서 떨어지는 거리 */
  extraGap: number;
  /** 의존 칩: 넓은 배치는 이름표 옆에, 좁은 배치는 이름표 아래에 */
  depsStack: boolean;
  depsRowH: number;
  /** 시작 횟수 띠: 축의 양 끝 */
  axisX0: number;
  axisX1: number;
  /** 멈추기: cgroup 상자와 기다림 막대. 넓은 배치는 옆으로, 좁은 배치는 아래로 */
  cgroupW: number;
  cgroupH: number;
  timerStack: boolean;
  /** 저널: 덧칸 아래 이만큼 떨어져 시작, 접은 줄의 최대 */
  journalGap: number;
  journalRows: number;
  journalRowH: number;
  /** 저널 한 줄에 넣는 글자 수 (넘으면 낱말 사이에서 접는다). 넓은 배치는 접지 않는다 */
  journalChars: number;
}

export const GAP = 4;
/** 시작 횟수 띠의 높이, 띠 틱 칩의 폭과 높이 */
export const BAND_H = 64;
export const TICK_W = 14;
export const TICK_H = 16;
/** 멈춤 기다림 막대: cgroup 상자 아래 틈(좁은 배치), 막대 덩어리 높이, cgroup 상자 안 훅 칸의 폭 */
export const TIMER_GAP = 12;
export const TIMER_H = 36;
export const HOOK_W = 172;
export const CELL_PAD = 6;
export const MONO = 0.6;
/** 글자 폭 어림: 한글 1em, 그 밖 고정폭 0.6em */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * MONO), 0);
export const chipW = (s: string) => Math.ceil(textW(s, 12)) + 14;

export const WIDE: SystemdLayout = {
  w: 640,
  narrow: false,
  pad: 12,
  cmdY: 8,
  cmdH: 26,
  timeX: 20,
  cmdTextX: 84,
  header: true,
  headY: 50,
  tableY: 56,
  lineH: 26,
  cellH: 22,
  cardGap: 0,
  lines: {
    boot: [
      [
        { key: "name", w: 196 },
        { key: "active", w: 108 },
        { key: "sub", w: 140 },
        { key: "job", w: 160 },
      ],
    ],
    restart: [
      [
        { key: "name", w: 108 },
        { key: "active", w: 108 },
        { key: "sub", w: 184 },
        { key: "pid", w: 88 },
        { key: "restarts", w: 112 },
      ],
    ],
    stop: [
      [
        { key: "name", w: 108 },
        { key: "active", w: 108 },
        { key: "sub", w: 184 },
        { key: "job", w: 120 },
        { key: "pid", w: 80 },
      ],
    ],
  },
  extraGap: 14,
  depsStack: false,
  depsRowH: 30,
  axisX0: 28,
  axisX1: 612,
  cgroupW: 280,
  cgroupH: 70,
  timerStack: false,
  journalGap: 16,
  journalRows: 4,
  journalRowH: 16,
  journalChars: 200,
};

export const NARROW: SystemdLayout = {
  w: 400,
  narrow: true,
  pad: 8,
  cmdY: 8,
  cmdH: 26,
  timeX: 16,
  cmdTextX: 72,
  header: false,
  headY: 0,
  tableY: 44,
  lineH: 26,
  cellH: 22,
  cardGap: 6,
  lines: {
    boot: [
      [{ key: "name", w: 384 }],
      [
        { key: "active", w: 108 },
        { key: "sub", w: 120 },
        { key: "job", w: 148 },
      ],
    ],
    restart: [
      [
        { key: "name", w: 132 },
        { key: "pid", w: 112 },
        { key: "restarts", w: 132 },
      ],
      [
        { key: "active", w: 108 },
        { key: "sub", w: 272 },
      ],
    ],
    stop: [
      [
        { key: "name", w: 112 },
        { key: "job", w: 160 },
        { key: "pid", w: 104 },
      ],
      [
        { key: "active", w: 108 },
        { key: "sub", w: 272 },
      ],
    ],
  },
  extraGap: 14,
  depsStack: true,
  depsRowH: 50,
  axisX0: 20,
  axisX1: 380,
  cgroupW: 384,
  cgroupH: 70,
  timerStack: true,
  journalGap: 16,
  journalRows: 6,
  journalRowH: 15,
  journalChars: 56,
};

/** 한 줄 안 칸들의 x */
export function colXs(l: SystemdLayout, line: Col[]): number[] {
  const xs: number[] = [];
  let x = l.pad;
  for (const c of line) {
    xs.push(x);
    x += c.w + GAP;
  }
  return xs;
}

/** 줄 안 칸 폭의 합 (틈 포함) */
export const lineW = (line: Col[]) => line.reduce((s, c) => s + c.w, 0) + GAP * (line.length - 1);

/** 유닛 하나(카드)의 높이 */
export const cardH = (l: SystemdLayout, sc: SystemdScenario) =>
  l.lines[sc].length * l.lineH + l.cardGap;

/** i 번째 유닛의 j 번째 줄의 위 */
export const lineTop = (l: SystemdLayout, sc: SystemdScenario, i: number, j: number) =>
  l.tableY + i * cardH(l, sc) + j * l.lineH;

/** 표의 아래 (마지막 칸의 아래) */
export const tableBottom = (l: SystemdLayout, sc: SystemdScenario, units: number) =>
  lineTop(l, sc, units - 1, l.lines[sc].length - 1) + l.cellH;

/** 덧칸의 위 */
export const extraTop = (l: SystemdLayout, sc: SystemdScenario, units: number) =>
  tableBottom(l, sc, units) + l.extraGap;

/** 시나리오마다 덧칸의 높이 */
export function extraH(l: SystemdLayout, sc: SystemdScenario): number {
  if (sc === "boot") return l.depsRowH + (l.depsStack ? 42 : 22);
  if (sc === "restart") return BAND_H;
  return l.timerStack ? l.cgroupH + TIMER_GAP + TIMER_H : l.cgroupH;
}

/** 저널의 위 (머리 글자 줄의 위) */
export const journalTop = (l: SystemdLayout, sc: SystemdScenario, units: number) =>
  extraTop(l, sc, units) + extraH(l, sc) + l.journalGap;

/** 저널 머리 글자 줄과 접은 줄 전체의 높이 */
export const journalH = (l: SystemdLayout) => 18 + l.journalRows * l.journalRowH;

/** 접은 줄의 들여쓰기 (글자 수, 시각 "00.000 " 뒤에 맞춘다) */
export const JOURNAL_INDENT = 7;
export const JOURNAL_PX = 11;

export interface JournalRow {
  text: string;
  /** 앞 줄에서 접혀 넘어온 줄이면 들여 쓴다 */
  indent: boolean;
}

/** 저널 한 줄을 글자 수에 맞춰 낱말 사이에서 접는다 */
export function wrapJournal(text: string, max: number): JournalRow[] {
  const out: JournalRow[] = [];
  let rest = text;
  let limit = max;
  while (rest.length > limit) {
    let cut = rest.lastIndexOf(" ", limit);
    if (cut <= 0) cut = limit;
    out.push({ text: rest.slice(0, cut), indent: out.length > 0 });
    rest = rest.slice(cut).trimStart();
    limit = max - JOURNAL_INDENT;
  }
  out.push({ text: rest, indent: out.length > 0 });
  return out;
}

/** 저널 줄의 왼쪽 */
export const journalX = (l: SystemdLayout, r: JournalRow) =>
  l.pad + (r.indent ? JOURNAL_INDENT * JOURNAL_PX * MONO : 0);

/** 띠 축: 0 ~ 10초를 x 로 */
export const BAND_SPAN = 10;
export const bandX = (l: SystemdLayout, t: number) =>
  l.axisX0 + ((l.axisX1 - l.axisX0) * Math.min(t, BAND_SPAN)) / BAND_SPAN;

/** 그림 높이: 시나리오마다 저널 아래 6 까지 (시나리오를 바꾸면 재생기를 새로 그리므로 높이가 달라도 된다) */
export const sceneH = (l: SystemdLayout, sc: SystemdScenario, units: number) =>
  journalTop(l, sc, units) + journalH(l) + 6;
