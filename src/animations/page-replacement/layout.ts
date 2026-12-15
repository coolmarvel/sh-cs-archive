// 페이지 교체 장면 배치 (OS-016, ADR-0008). 위에서 아래로 참조열 상자(참조 순번, 참조 칸, 칸 아래 F 와 H 칩), 프레임 상자(프레임마다 한 줄:
// 시곗바늘 칩, 프레임 번호, 페이지 칸, 정책이 보는 값, 내보냄과 되쓰기 칩, 맨 아래 규칙 한두 줄), 누적 수 띠.
// 높이는 시나리오(프레임 수, 참조 수)와 언어(규칙 줄 수)로만 정해져, 단계를 넘겨도 장면이 흔들리지 않는다.
// 글자 폭은 한글 1em, 나머지 0.6em 으로 어림한다.
import type { Locale } from "@/lib/i18n/config";
import {
  SCENARIO_SETUP,
  type Policy,
  type ReplacementScenario,
  type ReplacementState,
  type Slot,
} from "./frames";

export const textW = (s: string, px: number) =>
  [...s].reduce((w, ch) => w + (/[ㄱ-힝]/.test(ch) ? px : px * 0.6), 0);
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;
export const CHIP_H = 20;
export const ROW_H = 32;
export const CELL_H = 28;
export const PAGE_H = 24;
export const RULE_LINE = 16;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Geometry {
  narrow: boolean;
  w: number;
  h: number;
  refs: Box;
  /** 참조열 이름의 글자 기준선 자리 */
  refLabel: { x: number; y: number };
  cellX: (i: number) => number;
  cellW: number;
  numY: number;
  cellY: number;
  markY: number;
  frames: Box;
  rowY: (k: number) => number;
  col: { hand: number; name: number; page: number; value: number };
  pageW: number;
  /** 시계의 A, D 칸 폭 */
  bitW: number;
  ruleLines: string[];
  ruleY: number;
  counts: Box;
}

export const PR_SCENE_TEXT: Record<
  Locale,
  {
    heading: string;
    refs: string;
    frames: string;
    frame: (k: number) => string;
    hand: string;
    evict: string;
    writeBack: string;
    value: { fifo: string; lru: string; opt: string; never: string };
    rule: Record<Policy, string>;
    count: { faults: string; hits: string; writeBacks: string };
    legend: string;
  }
> = {
  ko: {
    heading: "페이지 교체: OPT, FIFO 3칸과 4칸, LRU, 시계 정책이 같은 참조열에서 내는 부재",
    refs: "참조열",
    frames: "프레임",
    frame: (k) => `프레임 ${k}`,
    hand: "바늘",
    evict: "내보냄",
    writeBack: "되쓰기",
    value: { fifo: "들어온 때", lru: "마지막 사용", opt: "다음 사용", never: "다시 안 씀" },
    rule: {
      opt: "규칙: 가장 늦게 쓰일 페이지를 내보냅니다 (미래를 알아야 해서 잣대로만 씁니다)",
      fifo: "규칙: 가장 먼저 들어온 페이지를 내보냅니다 (적중해도 순서는 그대로)",
      lru: "규칙: 가장 오래 쓰지 않은 페이지를 내보냅니다 (적중하면 마지막 사용을 지금으로)",
      clock:
        "규칙: 바늘이 A 를 0 으로 지우며 돌다가 A 가 0 인 페이지를 내보냅니다 (D 가 1 이면 먼저 되쓰기)",
    },
    count: { faults: "부재", hits: "적중", writeBacks: "되쓰기" },
    legend: "F 부재, H 적중, w 쓰기",
  },
  en: {
    heading:
      "Page replacement: faults from OPT, FIFO with 3 and 4 frames, LRU and clock on the same reference string",
    refs: "refs",
    frames: "frames",
    frame: (k) => `frame ${k}`,
    hand: "hand",
    evict: "evict",
    writeBack: "write back",
    value: { fifo: "loaded at", lru: "last used", opt: "next use", never: "never again" },
    rule: {
      opt: "rule: evict the page used furthest in the future (needs the future, so only a yardstick)",
      fifo: "rule: evict the page that came in first (a hit keeps the order)",
      lru: "rule: evict the page unused the longest (a hit moves its last use to now)",
      clock:
        "rule: the hand clears A to 0 as it turns and evicts the first page with A at 0 (D at 1 means write back first)",
    },
    count: { faults: "faults", hits: "hits", writeBacks: "write backs" },
    legend: "F fault, H hit, w write",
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

export function geometry(scenario: ReplacementScenario, narrow: boolean, locale: Locale): Geometry {
  const setup = SCENARIO_SETUP[scenario];
  const n = setup.refs.length;
  const w = narrow ? 400 : 640;
  const bw = w - 16;
  const cellW = narrow ? 28 : 40;
  const pitch = cellW + (narrow ? 2 : 6);
  const x0 = narrow ? 8 + (bw - (n * pitch - (pitch - cellW))) / 2 : 80;
  const top = narrow ? 20 : 0;
  const refs = { x: 8, y: 8, w: bw, h: top + 82 };
  const numY = refs.y + top + 18;
  const cellY = refs.y + top + 22;
  const markY = cellY + CELL_H + 4;
  const refLabel = narrow ? { x: refs.x + 10, y: refs.y + 16 } : { x: refs.x + 10, y: cellY + 19 };
  const t = PR_SCENE_TEXT[locale];
  const ruleLines = wrap(t.rule[setup.policy], bw - 20);
  const framesY = refs.y + refs.h + 8;
  const rows0 = framesY + 24;
  const ruleY = rows0 + setup.frames * ROW_H + 4 + 12;
  const frames = {
    x: 8,
    y: framesY,
    w: bw,
    h: ruleY - framesY + (ruleLines.length - 1) * RULE_LINE + 8,
  };
  const countsLines = narrow ? 2 : 1;
  const counts = { x: 8, y: frames.y + frames.h + 8, w: bw, h: 10 + countsLines * 18 };
  return {
    narrow,
    w,
    h: counts.y + counts.h + 8,
    refs,
    refLabel,
    cellX: (i) => x0 + i * pitch,
    cellW,
    numY,
    cellY,
    markY,
    frames,
    rowY: (k) => rows0 + k * ROW_H,
    col: narrow
      ? { hand: 14, name: 66, page: 80, value: 124 }
      : { hand: 18, name: 72, page: 150, value: 204 },
    pageW: narrow ? 36 : 40,
    bitW: narrow ? 38 : 44,
    ruleLines,
    ruleY,
    counts,
  };
}

/** 프레임 줄의 정책 값: 이름표와 값 (시계는 null, A 와 D 칸으로 그린다) */
export function slotValue(
  s: Pick<ReplacementState, "policy">,
  slot: Slot,
  locale: Locale,
): { label: string; value: string } | null {
  if (slot.page === null || s.policy === "clock") return null;
  const v = PR_SCENE_TEXT[locale].value;
  if (s.policy === "fifo") return { label: v.fifo, value: String(slot.loadedAt) };
  if (s.policy === "lru") return { label: v.lru, value: String(slot.usedAt) };
  return slot.nextUse === null
    ? { label: v.never, value: "" }
    : { label: v.opt, value: String(slot.nextUse) };
}

/** 정책 값 글자의 끝 x (이름표 11px, 값 12px 또는 좁으면 11px) */
export function slotValueEnd(g: Geometry, v: { label: string; value: string }): number {
  return g.col.value + textW(v.label, 11) + (v.value ? 5 + textW(v.value, g.narrow ? 11 : 12) : 0);
}

/** 내보냄 칩과 되쓰기 칩의 x */
export function chipXs(g: Geometry, locale: Locale): { evict: number; writeBack: number } {
  const t = PR_SCENE_TEXT[locale];
  const evict = g.narrow ? 216 : 400;
  return { evict, writeBack: evict + chipW(t.evict) + 6 };
}

/** 참조 칸 글자: 쓰기면 뒤에 w */
export const refLabel = (r: { page: number; write: boolean }) => `${r.page}${r.write ? "w" : ""}`;

/** 지금 처리하는 참조 칸 (시작과 끝 단계에는 없음) */
export const currentRef = (s: ReplacementState): number | null =>
  s.stage === "idle" || s.stage === "done" ? null : s.pos;

export interface CountField {
  label: string;
  value: string;
  key: "faults" | "hits" | "writeBacks";
}

export function countFields(s: ReplacementState, locale: Locale): CountField[] {
  const t = PR_SCENE_TEXT[locale].count;
  const out: CountField[] = [
    { label: t.faults, value: String(s.faults), key: "faults" },
    { label: t.hits, value: String(s.hits), key: "hits" },
  ];
  if (s.policy === "clock")
    out.push({ label: t.writeBacks, value: String(s.writeBacks), key: "writeBacks" });
  return out;
}

/** 누적 수 띠의 x 자리: 이름 뒤 값, 칸 사이 16 */
export function countPlaces(fields: CountField[], g: Geometry) {
  let x = g.counts.x + 12;
  return fields.map((f) => {
    const lx = x;
    const vx = lx + textW(f.label, 11) + 8;
    const vw = textW(f.value, g.narrow ? 11 : 12);
    x = vx + vw + 16;
    return { lx, vx, vw, end: vx + vw };
  });
}
