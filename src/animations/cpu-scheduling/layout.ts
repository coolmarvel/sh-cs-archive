// CPU 스케줄링 장면 배치 (OS-018, ADR-0008). 위에서 아래로 간트 상자(CPU 줄의 토막과 아직 오지 않은 시간 칸, 아래 눈금),
// 실행 상자(실행 중 칩과 RR 의 퀀텀, 준비 큐 칩), 프로세스 표(이름, 도착, 버스트, 남은 시간, 대기, 끝난 때, 이번 단계의 사건 칩, 맨 아래 규칙),
// 평균 띠(평균 대기, 평균 반환, 평균 응답, 선점 수). 높이는 정책과 언어(규칙 줄 수)로만 정해져, 단계를 넘겨도 장면이 흔들리지 않는다.
// 좁은 배치(400)는 줄을 왼쪽에서 시작하고 평균 띠를 두 줄로 접는다. 글자 폭은 한글 1em, 나머지 0.6em 으로 어림한다.
import type { Locale } from "@/lib/i18n/config";
import { PROCS, type Mark, type Policy, type SchedState } from "./frames";

export const textW = (s: string, px: number) =>
  [...s].reduce((w, ch) => w + (/[ㄱ-힝]/.test(ch) ? px : px * 0.6), 0);
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
export const BAR_H = 28;
export const ROW_H = 26;
export const NAME_W = 28;
export const RULE_LINE = 16;
/** 이름표와 값 사이 최소 간격 */
export const GAP = 8;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const CS_SCENE_TEXT: Record<
  Locale,
  {
    heading: string;
    cpu: string;
    running: string;
    queue: string;
    quantum: string;
    none: string;
    empty: string;
    cols: [string, string, string, string, string];
    mark: Record<Mark, string>;
    avg: { waiting: string; turnaround: string; response: string; preemptions: string };
    rule: Record<Policy, string>;
  }
> = {
  ko: {
    heading: "CPU 스케줄링: FCFS, SJF, SRTF, RR 이 같은 프로세스 넷을 돌리는 순서와 평균 대기 시간",
    cpu: "CPU",
    running: "실행 중",
    queue: "준비 큐",
    quantum: "퀀텀",
    none: "없음",
    empty: "비어 있음",
    cols: ["도착", "버스트", "남은 시간", "대기", "끝난 때"],
    mark: { arrived: "도착", preempted: "밀려남", done: "끝" },
    avg: {
      waiting: "평균 대기",
      turnaround: "평균 반환",
      response: "평균 응답",
      preemptions: "선점",
    },
    rule: {
      fcfs: "규칙: 온 순서대로 CPU 를 주고, 잡은 프로세스는 끝까지 실행합니다 (비선점)",
      sjf: "규칙: CPU 가 비면 버스트가 가장 짧은 프로세스를 골라 끝까지 실행합니다 (비선점)",
      srtf: "규칙: 남은 시간이 가장 짧은 프로세스를 실행하고, 더 짧은 프로세스가 오면 밀어냅니다 (선점)",
      rr: "규칙: 맨 앞 프로세스에 퀀텀 2 를 주고, 다 쓰면 준비 큐 끝으로 보냅니다 (선점)",
    },
  },
  en: {
    heading:
      "CPU scheduling: the order in which FCFS, SJF, SRTF and RR run the same four processes, and the average waiting time",
    cpu: "CPU",
    running: "running",
    queue: "ready queue",
    quantum: "quantum",
    none: "none",
    empty: "empty",
    cols: ["arrival", "burst", "left", "waited", "finish"],
    mark: { arrived: "new", preempted: "preempted", done: "done" },
    avg: {
      waiting: "avg waiting",
      turnaround: "avg turnaround",
      response: "avg response",
      preemptions: "preemptions",
    },
    rule: {
      fcfs: "rule: serve in arrival order; a process keeps the CPU until it finishes (non-preemptive)",
      sjf: "rule: when the CPU is free, run the shortest burst to completion (non-preemptive)",
      srtf: "rule: run the process with the least time left; a shorter arrival preempts it (preemptive)",
      rr: "rule: give the head a quantum of 2; when it runs out, back to the tail (preemptive)",
    },
  },
};

/** 낱말 단위로 접는다 (11px 기준) */
export function wrap(text: string, width: number, px = 11): string[] {
  const out: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && textW(next, px) > width) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

export interface Geometry {
  narrow: boolean;
  w: number;
  h: number;
  /** 간트 상자 */
  gantt: Box;
  /** 이름표(CPU, 실행 중, 준비 큐)와 표의 이름 칸이 시작하는 x */
  labelX: number;
  barY: number;
  cellX: (t: number) => number;
  cellW: number;
  total: number;
  rulerY: number;
  /** 실행 상자 */
  ready: Box;
  runY: number;
  queueY: number;
  chipX: number;
  /** 프로세스 표 */
  table: Box;
  headY: number;
  rowY: (i: number) => number;
  /** 숫자 칸 다섯의 가운데 x */
  numX: number[];
  markX: number;
  ruleLines: string[];
  ruleY: number;
  /** 평균 띠 */
  strip: Box;
  stripLines: number;
}

export function geometry(policy: Policy, narrow: boolean, locale: Locale): Geometry {
  const t = CS_SCENE_TEXT[locale];
  const w = narrow ? 400 : 640;
  const bw = w - 16;
  const right = 8 + bw;
  const labelX = 18;
  const total = PROCS.reduce((a, p) => a + p.burst, 0);
  const x0 = narrow ? 48 : 80;
  const cellW = Math.min(40, Math.floor((right - 10 - x0) / total));
  const gantt = { x: 8, y: 8, w: bw, h: 60 };
  const barY = gantt.y + 10;
  const rulerY = barY + BAR_H + 14;
  const ready = { x: 8, y: gantt.y + gantt.h + 8, w: bw, h: 64 };
  const runY = ready.y + 8;
  const queueY = runY + 28;
  const chipX = labelX + Math.ceil(Math.max(textW(t.running, 11), textW(t.queue, 11))) + 10;
  const table = { x: 8, y: ready.y + ready.h + 8, w: bw, h: 0 };
  const headY = table.y + 16;
  const rows0 = table.y + 24;
  const n = PROCS.length;
  const numX = narrow ? [74, 120, 166, 212, 258] : [110, 170, 230, 290, 350];
  const markX = narrow ? 286 : 392;
  const ruleLines = wrap(t.rule[policy], bw - 20);
  const ruleY = rows0 + n * ROW_H + 4 + 12;
  table.h = ruleY + (ruleLines.length - 1) * RULE_LINE + 8 - table.y;
  const stripLines = narrow ? 2 : 1;
  const strip = { x: 8, y: table.y + table.h + 8, w: bw, h: 10 + stripLines * 18 };
  return {
    narrow,
    w,
    h: strip.y + strip.h + 8,
    gantt,
    labelX,
    barY,
    cellX: (k) => x0 + k * cellW,
    cellW,
    total,
    rulerY,
    ready,
    runY,
    queueY,
    chipX,
    table,
    headY,
    rowY: (i) => rows0 + i * ROW_H,
    numX,
    markX,
    ruleLines,
    ruleY,
    strip,
    stripLines,
  };
}

/** 표의 숫자 칸 다섯: 도착, 버스트, 남은 시간, 대기, 끝난 때 ("-" 는 아직 안 끝남) */
export function rowValues(s: SchedState, i: number): string[] {
  const p = s.procs[i];
  const r = s.rows[i];
  return [
    String(p.arrival),
    String(p.burst),
    String(r.remaining),
    String(r.waited),
    r.finish === null ? "-" : String(r.finish),
  ];
}

/** 이번 단계에 바뀐 숫자 칸 (남은 시간, 대기, 끝난 때) */
export function freshCols(s: SchedState, i: number): number[] {
  const out: number[] = [];
  if (s.changed.includes(`row${i}.remaining`)) out.push(2);
  if (s.changed.includes(`row${i}.waited`)) out.push(3);
  if (s.changed.includes(`row${i}.finish`)) out.push(4);
  return out;
}

/** 사건 칩의 x 자리: 칩 사이 6 */
export function markPlaces(marks: Mark[], g: Geometry, locale: Locale) {
  const t = CS_SCENE_TEXT[locale];
  let x = g.markX;
  return marks.map((m) => {
    const label = t.mark[m];
    const at = x;
    x += chipW(label) + 6;
    return { mark: m, label, x: at, end: at + chipW(label) };
  });
}

/** 준비 큐 칩의 x 자리 */
export function queuePlaces(s: SchedState, g: Geometry) {
  let x = g.chipX;
  return s.queue.map((i) => {
    const label = s.procs[i].name;
    const at = x;
    x += chipW(label) + 6;
    return { proc: i, label, x: at, end: at + chipW(label) };
  });
}

/** RR 의 퀀텀 이름표와 값 자리 (실행 중 칩 뒤) */
export function quantumPlace(s: SchedState, g: Geometry, locale: Locale) {
  if (s.quantum === null || s.running === null) return null;
  const t = CS_SCENE_TEXT[locale];
  const lx = g.chipX + chipW(s.procs[s.running].name) + 12;
  const vx = lx + textW(t.quantum, 11) + GAP;
  const value = `${s.quantumUsed}/${s.quantum}`;
  return { label: t.quantum, value, lx, vx, end: vx + textW(value, g.narrow ? 11 : 12) };
}

export interface AvgField {
  key: "waiting" | "turnaround" | "response" | "preemptions";
  label: string;
  value: string;
}

export function avgFields(s: SchedState, locale: Locale): AvgField[] {
  const t = CS_SCENE_TEXT[locale].avg;
  const v = (x: number | undefined) => (x === undefined ? "-" : x.toFixed(2));
  return [
    { key: "waiting", label: t.waiting, value: v(s.avg?.waiting) },
    { key: "turnaround", label: t.turnaround, value: v(s.avg?.turnaround) },
    { key: "response", label: t.response, value: v(s.avg?.response) },
    { key: "preemptions", label: t.preemptions, value: String(s.preemptions) },
  ];
}

/** 평균 띠의 자리: 이름 뒤 GAP, 칸 사이 16. 좁으면 두 칸씩 두 줄 */
export function avgPlaces(fields: AvgField[], g: Geometry) {
  const perLine = g.narrow ? 2 : fields.length;
  let x = 0;
  return fields.map((f, i) => {
    const line = Math.floor(i / perLine);
    if (i % perLine === 0) x = g.strip.x + 12;
    const lx = x;
    const vx = lx + textW(f.label, 11) + GAP;
    const px = g.narrow ? 11 : 12;
    const vw = textW(f.value, px);
    // 평균 값은 끝 단계 전에 "-" 다. 넉 자리 폭을 잡아 두어 뒤 칸이 단계마다 움직이지 않게 한다
    const slot = f.key === "preemptions" ? vw : Math.max(vw, textW("0.00", px));
    x = vx + slot + 16;
    return { lx, vx, vw, end: vx + vw, y: g.strip.y + 5 + 13 + line * 18 };
  });
}
