// 정규화 장면 배치 (DB-009, ADR-0008). 위에서 아래로 한 일 띠(SQL 또는 종속, 결과 칩, 남은 사본 수), 표 자리, 범례.
// 표 자리는 시나리오로만 정해지고, 아직 없는 표는 점선 상자로 자리를 지킨다. 그래서 단계를 넘겨도 장면이 흔들리지 않는다.
// 좁은 배치(400)는 열을 좁히고, 잘못 나누기 장면은 원래 표와 조인 결과를 위에, 나눈 두 표를 아래에 둔다.
// 글자 폭은 한글 1em, 나머지 0.6em 으로 어림한다.
import type { Locale } from "@/lib/i18n/config";
import { normFrames, type ChipKind, type Mark, type Scenario, type SlotId } from "./frames";

export const textW = (s: string, px: number) =>
  [...s].reduce((w, ch) => w + (/[ㄱ-힝]/.test(ch) ? px : px * 0.6), 0);
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;

export const CHIP_H = 20;
export const TITLE_H = 20;
export const HEAD_H = 22;
export const ROW_H = 22;
export const OP_LINE = 16;
export const LEGEND_LINE = 18;
export const SWATCH = 12;
/** 이름표와 값 사이, 표와 표 사이 최소 간격 */
export const GAP = 8;

export type LegendKey = Exclude<Mark, "plain"> | "key";

export const NORM_TEXT: Record<
  Locale,
  {
    heading: string;
    copiesLeft: string;
    chip: Record<ChipKind, (n: number) => string>;
    legend: Record<Scenario, readonly (readonly [LegendKey, string])[]>;
  }
> = {
  ko: {
    heading:
      "정규화: 주문 장부 한 장에 생기는 이상 현상과 표 나누기, 종속 검사, 잘못 나눈 표의 조인",
    copiesLeft: "남은 사본",
    chip: {
      copies: (n) => `사본 ${n}칸`,
      changed: (n) => `${n}칸 바뀜`,
      conflict: () => "모순",
      lost: (n) => `사실 ${n}개 사라짐`,
      rejected: () => "거부",
      made: (n) => `새 표 ${n}줄`,
      equal: (n) => `원래와 같은 ${n}줄`,
      first: () => "처음 보는 값",
      match: () => "적어 둔 값과 같음",
      violated: () => "어긋남",
      clean: () => "어긋난 줄 없음",
      rows: (n) => `${n}줄`,
      invented: (n) => `없던 줄 ${n}개`,
    },
    legend: {
      anomaly: [
        ["key", "키"],
        ["copy", "사본"],
        ["changed", "쓴 값"],
        ["bad", "문제가 된 칸"],
        ["gone", "지운 줄"],
      ],
      split: [
        ["key", "키"],
        ["copy", "사본"],
        ["new", "새로 채운 칸"],
        ["changed", "쓴 값"],
        ["gone", "떠난 열"],
        ["bad", "문제가 된 칸"],
      ],
      check: [
        ["key", "키"],
        ["now", "지금 읽는 칸"],
        ["changed", "견주는 칸"],
        ["new", "처음 적은 값"],
        ["bad", "어긋난 칸"],
      ],
      lossy: [
        ["key", "키"],
        ["now", "지금 찾는 줄"],
        ["changed", "이어지는 줄"],
        ["new", "새로 채운 줄"],
        ["bad", "없던 줄"],
      ],
    },
  },
  en: {
    heading:
      "Normalization: anomalies in one order sheet, splitting it, checking a dependency, and the join after a bad split",
    copiesLeft: "copies left",
    chip: {
      copies: (n) => (n === 1 ? "1 copy" : `${n} copies`),
      changed: (n) => (n === 1 ? "1 cell changed" : `${n} cells changed`),
      conflict: () => "contradiction",
      lost: (n) => (n === 1 ? "1 fact lost" : `${n} facts lost`),
      rejected: () => "rejected",
      made: (n) => `new table, ${n} rows`,
      equal: (n) => `same ${n} rows as before`,
      first: () => "first time seen",
      match: () => "same as written",
      violated: () => "violated",
      clean: () => "no violation found",
      rows: (n) => `${n} rows`,
      invented: (n) => `${n} invented rows`,
    },
    legend: {
      anomaly: [
        ["key", "key"],
        ["copy", "copy"],
        ["changed", "value written"],
        ["bad", "problem cell"],
        ["gone", "deleted row"],
      ],
      split: [
        ["key", "key"],
        ["copy", "copy"],
        ["new", "newly filled"],
        ["changed", "value written"],
        ["gone", "column moved out"],
        ["bad", "problem cell"],
      ],
      check: [
        ["key", "key"],
        ["now", "reading now"],
        ["changed", "compared with"],
        ["new", "first written"],
        ["bad", "disagrees"],
      ],
      lossy: [
        ["key", "key"],
        ["now", "looking up"],
        ["changed", "matching row"],
        ["new", "newly filled"],
        ["bad", "invented row"],
      ],
    },
  },
};

export interface Slot {
  x: number;
  y: number;
  cols: readonly number[];
  /** 이 자리에 오는 표의 가장 많은 행 수 */
  rows: number;
  w: number;
  h: number;
}

export interface Geometry {
  narrow: boolean;
  w: number;
  h: number;
  strip: { x: number; y: number; w: number; h: number };
  opY: number;
  opLines: number;
  chipY: number;
  slots: Partial<Record<SlotId, Slot>>;
  legend: { key: LegendKey; label: string; x: number; y: number }[];
  /** 한 일 줄의 글자 크기 */
  opPx: number;
}

type SlotSpec = Record<
  "wide" | "narrow",
  Partial<Record<SlotId, [x: number, dy: number, cols: number[], rows: number]>>
>;

const tableH = (rows: number) => TITLE_H + HEAD_H + rows * ROW_H;
const SHEET_W = [100, 76, 88, 84, 96, 76, 96];
const SHEET_N = [62, 46, 52, 54, 56, 46, 62];
const below6 = tableH(6) + 10;

const SLOTS: Record<Scenario, SlotSpec> = {
  anomaly: {
    wide: { sheet: [12, 0, SHEET_W, 6] },
    narrow: { sheet: [11, 0, SHEET_N, 6] },
  },
  split: {
    wide: {
      sheet: [12, 0, SHEET_W, 6],
      products: [12, below6, [64, 72], 3],
      orders: [194, below6, [92, 68, 80], 3],
      buyers: [480, below6, [68, 80], 2],
    },
    narrow: {
      sheet: [11, 0, SHEET_N, 6],
      products: [11, below6, [42, 50], 3],
      orders: [123, below6, [58, 46, 50], 3],
      buyers: [293, below6, [46, 50], 2],
    },
  },
  check: {
    wide: { sheet: [12, 0, SHEET_W, 6], seen: [12, below6, [100, 100], 2] },
    narrow: { sheet: [11, 0, SHEET_N, 6], seen: [11, below6, [80, 80], 2] },
  },
  lossy: {
    wide: {
      sheet: [12, 0, [76, 60, 68], 4],
      left: [244, 0, [72, 68], 4],
      right: [244, tableH(4) + 10, [68, 72], 3],
      joined: [412, 0, [76, 64, 76], 7],
    },
    narrow: {
      sheet: [12, 0, [62, 52, 58], 4],
      joined: [216, 0, [62, 52, 58], 7],
      left: [12, tableH(7) + 10, [62, 58], 4],
      right: [216, tableH(7) + 10, [58, 62], 3],
    },
  },
};

/** 낱말 단위로 접는다 (고정폭 글자) */
export function wrap(text: string, width: number, px: number): string[] {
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

export function geometry(scenario: Scenario, narrow: boolean, locale: Locale): Geometry {
  const w = narrow ? 400 : 640;
  const strip = { x: 8, y: 8, w: w - 16, h: 0 };
  const opPx = narrow ? 11 : 12;
  const opLines = Math.max(
    ...normFrames(scenario, locale).map((f) => wrap(f.state.op, strip.w - 20, opPx).length),
  );
  const opY = strip.y + 18;
  const chipY = opY + (opLines - 1) * OP_LINE + 9;
  strip.h = chipY + CHIP_H + 8 - strip.y;
  const y0 = strip.y + strip.h + 6;

  const slots: Partial<Record<SlotId, Slot>> = {};
  let bottom = y0;
  const spec = SLOTS[scenario][narrow ? "narrow" : "wide"];
  for (const [id, [x, dy, cols, rows]] of Object.entries(spec) as [
    SlotId,
    [number, number, number[], number],
  ][]) {
    const slot = {
      x,
      y: y0 + dy,
      cols,
      rows,
      w: cols.reduce((a, b) => a + b, 0),
      h: tableH(rows),
    };
    slots[id] = slot;
    bottom = Math.max(bottom, slot.y + slot.h);
  }

  let x = 12;
  let y = bottom + 12;
  const legend = NORM_TEXT[locale].legend[scenario].map(([key, label]) => {
    const size = SWATCH + 5 + textW(label, 11);
    if (x > 12 && x + size > w - 10) {
      x = 12;
      y += LEGEND_LINE;
    }
    const item = { key, label, x, y };
    x += size + 14;
    return item;
  });
  return { narrow, w, h: y + SWATCH + 8, strip, opY, opLines, chipY, slots, legend, opPx };
}

/** 열마다 왼쪽 x */
export const colLefts = (slot: Slot): number[] =>
  slot.cols.map((_, k) => slot.x + slot.cols.slice(0, k).reduce((a, b) => a + b, 0));

export const headTop = (slot: Slot) => slot.y + TITLE_H;
export const rowTop = (slot: Slot, i: number) => slot.y + TITLE_H + HEAD_H + i * ROW_H;

/** 남은 사본 수의 자리: 칩 자리의 가장 긴 칩 뒤에서 시작하지 않고 띠 오른쪽 끝에 맞춘다 */
export function copiesPlace(g: Geometry, locale: Locale, n: number) {
  const value = String(n);
  const vx = g.strip.x + g.strip.w - 12 - textW(value, 12);
  const lx = vx - GAP - textW(NORM_TEXT[locale].copiesLeft, 11);
  return { lx, vx, value, y: g.chipY + 14 };
}
