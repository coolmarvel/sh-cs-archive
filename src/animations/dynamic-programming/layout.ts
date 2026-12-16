// 동적 계획법 장면의 배치 값(viewBox 단위). 코드 패널 옆(넓은 재생기)과 아래(좁은 재생기) 모두 400 폭 하나로 그린다.
// 맨 위 문제와 센 수, 둘째와 셋째 줄 이번 단계의 셈, 열 번호, 표(메모 한 행, 배낭 네 행, 1차원 한 행),
// 시나리오마다 표 아래 한두 줄(메모 없는 부른 수와 호출 스택, 또는 고친 물건과 물건 칩), 결과 칩, 범례.
import type { Locale } from "@/lib/i18n/config";
import {
  CAPACITY,
  FIB_N,
  ITEMS,
  ROW_UPDATES,
  TABLE_CELLS,
  type DpScenario,
  type DpState,
} from "./frames";

export const VIEW_W = 400;
export const MARGIN = 8;
/** 행 이름 칸의 폭. 표는 그 오른쪽에서 시작한다 */
export const LABEL_W = 76;
export const COLS = CAPACITY + 1;
export const PITCH = 44;
export const CELL_W = 40;
export const CELL_H = 26;
export const ROW_PITCH = 32;
export const GRID_X0 = MARGIN + LABEL_W;

/** 글자 줄의 기준선 y */
export const TOP_Y = 16;
export const CALC1_Y = 36;
export const CALC2_Y = 54;
export const HEAD_Y = 74;
/** 첫 행 칸의 위 y */
export const GRID_Y = 82;
export const CHIP_H = 20;
export const LEGEND_BOX = 12;

/** 열 c 칸의 왼쪽 x (칸은 PITCH 안에서 가운데) */
export const cellX = (c: number) => GRID_X0 + c * PITCH + (PITCH - CELL_W) / 2;
/** 열 c 의 가운데 x */
export const colMid = (c: number) => GRID_X0 + c * PITCH + PITCH / 2;
/** 행 r 칸의 위 y */
export const cellY = (r: number) => GRID_Y + r * ROW_PITCH;

/** 글자 폭 어림 (한글 1em, 그 밖 0.6em) */
export const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

/** 칩 폭: 12px 고정폭 라벨 + 좌우 여백 8 */
export const chipW = (label: string) => Math.ceil(textW(label, 12)) + 16;

export const rowCount = (scenario: DpScenario) => (scenario === "table" ? ITEMS.length + 1 : 1);

export interface Geometry {
  viewH: number;
  /** 메모: 메모 없는 부른 수 줄과 호출 스택 줄의 기준선 */
  naiveY: number | null;
  stackY: number | null;
  /** 1차원: 고친 물건 줄의 기준선과 물건 칩의 위 y */
  writerY: number | null;
  itemY: number | null;
  /** 결과 칩의 위 y */
  chipY: number;
  legendY: number;
}

/** 시나리오마다 높이가 다르다 (한 시나리오 안에서는 그대로) */
export function geometry(scenario: DpScenario): Geometry {
  const gridBottom = cellY(rowCount(scenario) - 1) + CELL_H;
  let y = gridBottom;
  let naiveY: number | null = null;
  let stackY: number | null = null;
  let writerY: number | null = null;
  let itemY: number | null = null;
  if (scenario === "memo") {
    naiveY = y + 18;
    stackY = naiveY + 24;
    y = stackY;
  } else if (scenario !== "table") {
    writerY = y + 16;
    itemY = writerY + 10;
    y = itemY + CHIP_H;
  }
  const chipY = y + 12;
  const legendY = chipY + CHIP_H + 22;
  return { viewH: legendY + 10, naiveY, stackY, writerY, itemY, chipY, legendY };
}

export type CellRole = "empty" | "base" | "filled" | "current" | "dep" | "chosen";

const has = (cells: readonly (readonly [number, number])[], r: number, c: number) =>
  cells.some(([a, b]) => a === r && b === c);

/** 칸의 역할. 넣었다고 정한 칸 > 지금 적는 칸 > 읽는 칸 > 빈 칸 > 기저 칸 > 채운 칸 */
export function cellRole(s: DpState, r: number, c: number): CellRole {
  if (has(s.chosen, r, c)) return "chosen";
  if (has(s.current, r, c)) return "current";
  if (has(s.deps, r, c)) return "dep";
  if (s.values[r][c] === null) return "empty";
  if (s.scenario === "memo" && c <= 1) return "base";
  return "filled";
}

export type ChipKind = "active" | "committed" | "waiting" | "error" | "plain";

export interface SceneText {
  context: (s: DpScenario) => string;
  counter: (s: DpState) => string;
  rowLabels: (s: DpScenario) => string[];
  naive: string;
  stack: string;
  writer: string;
  items: string;
  legend: Record<DpScenario, [CellRole, string][]>;
  /** 결과 칩: 라벨, 종류, 옆 보조 글자. 없으면 null */
  chip: (s: DpState) => { label: string; kind: ChipKind; note: string } | null;
}

const itemLabel = (i: number) => `${ITEMS[i].name} (${ITEMS[i].wt}, ${ITEMS[i].val})`;
const tableRows = () => ["0", ...ITEMS.map((_, i) => `${i + 1} ${itemLabel(i)}`)];
const takenLabel = (s: DpState) => [...s.taken].reverse().join(", ");
const takenNote = (s: DpState, locale: Locale) => {
  const items = s.taken.map((n) => ITEMS.find((it) => it.name === n)!);
  const w = items.reduce((a, it) => a + it.wt, 0);
  return locale === "ko" ? `무게 ${w}, 값 ${s.result}` : `weight ${w}, value ${s.result}`;
};

/** 결과 칩: 두 언어가 같은 규칙, 글자만 다르다 */
function chipFor(
  s: DpState,
  locale: Locale,
): { label: string; kind: ChipKind; note: string } | null {
  const ko = locale === "ko";
  switch (s.phase) {
    case "hit":
      return { label: ko ? "메모 적중" : "memo hit", kind: "committed", note: "" };
    case "return":
      return { label: ko ? `돌려줌 ${s.result}` : `returns ${s.result}`, kind: "active", note: "" };
    case "take": {
      const name = s.taken[s.taken.length - 1];
      return { label: ko ? `넣음 ${name}` : `took ${name}`, kind: "committed", note: "" };
    }
    case "skip": {
      const name = ITEMS[s.item as number].name;
      return { label: ko ? `뺌 ${name}` : `left out ${name}`, kind: "plain", note: "" };
    }
    case "update":
      if (!s.reused) return null;
      return {
        label: ko
          ? `${ITEMS[s.item as number].name} 다시 넣음`
          : `${ITEMS[s.item as number].name} again`,
        kind: "waiting",
        note: "",
      };
    case "done":
      if (s.scenario === "table")
        return {
          label: ko ? `고름 ${takenLabel(s)}` : `taken ${takenLabel(s)}`,
          kind: "committed",
          note: takenNote(s, locale),
        };
      if (s.scenario === "down")
        return {
          label: `dp[${CAPACITY}] = ${s.result}`,
          kind: "committed",
          note: ko ? "표의 답과 같음" : "same as the table",
        };
      return {
        label: `dp[${CAPACITY}] = ${s.result}`,
        kind: "error",
        note: ko ? "0/1 배낭의 답은 17" : "the 0/1 answer is 17",
      };
    default:
      return null;
  }
}

export const SCENE_TEXT: Record<Locale, SceneText> = {
  ko: {
    context: (s) => (s === "memo" ? `fib(${FIB_N})` : `n = ${ITEMS.length}, W = ${CAPACITY}`),
    counter: (s) =>
      s.scenario === "memo"
        ? `부른 수 ${s.calls}, 적중 ${s.hits}`
        : s.scenario === "table"
          ? `채운 칸 ${s.work} / ${TABLE_CELLS}`
          : `셈한 칸 ${s.work} / ${ROW_UPDATES}`,
    rowLabels: (s) => (s === "memo" ? ["memo"] : s === "table" ? tableRows() : ["dp"]),
    naive: "메모 없이",
    stack: "호출 스택",
    writer: "고친 물건",
    items: "물건",
    legend: {
      memo: [
        ["base", "기저"],
        ["filled", "메모"],
        ["current", "지금 적음"],
        ["dep", "읽음"],
      ],
      table: [
        ["filled", "채움"],
        ["current", "지금 적음"],
        ["dep", "읽음"],
        ["chosen", "넣음"],
      ],
      down: [
        ["filled", "값"],
        ["current", "지금 적음"],
        ["dep", "읽음"],
      ],
      up: [
        ["filled", "값"],
        ["current", "지금 적음"],
        ["dep", "읽음"],
      ],
    },
    chip: (s) => chipFor(s, "ko"),
  },
  en: {
    context: (s) => (s === "memo" ? `fib(${FIB_N})` : `n = ${ITEMS.length}, W = ${CAPACITY}`),
    counter: (s) =>
      s.scenario === "memo"
        ? `calls ${s.calls}, hits ${s.hits}`
        : s.scenario === "table"
          ? `cells ${s.work} / ${TABLE_CELLS}`
          : `updates ${s.work} / ${ROW_UPDATES}`,
    rowLabels: (s) => (s === "memo" ? ["memo"] : s === "table" ? tableRows() : ["dp"]),
    naive: "no memo",
    stack: "stack",
    writer: "written by",
    items: "items",
    legend: {
      memo: [
        ["base", "base case"],
        ["filled", "memo"],
        ["current", "writing"],
        ["dep", "read"],
      ],
      table: [
        ["filled", "filled"],
        ["current", "writing"],
        ["dep", "read"],
        ["chosen", "taken"],
      ],
      down: [
        ["filled", "value"],
        ["current", "writing"],
        ["dep", "read"],
      ],
      up: [
        ["filled", "value"],
        ["current", "writing"],
        ["dep", "read"],
      ],
    },
    chip: (s) => chipFor(s, "en"),
  },
};

/** 범례 항목의 x: 네모, 6 띄고 글자, 14 띄고 다음 항목 */
export function legendPositions(texts: readonly string[]): number[] {
  const xs: number[] = [];
  let x = MARGIN;
  for (const text of texts) {
    xs.push(x);
    x += LEGEND_BOX + 6 + textW(text, 11) + 14;
  }
  return xs;
}

/** 이름표(11px) 다음 값이 시작하는 x */
export const afterLabelX = (label: string) => MARGIN + Math.ceil(textW(label, 11)) + 8;

/** 물건 칩들의 x: 이름표 다음, 칩 사이 6 */
export function itemChipXs(locale: Locale): number[] {
  const xs: number[] = [];
  let x = afterLabelX(SCENE_TEXT[locale].items);
  ITEMS.forEach((_, i) => {
    xs.push(x);
    x += chipW(itemLabel(i)) + 6;
  });
  return xs;
}
export const itemChipLabel = itemLabel;

/** 결과 칩 다음 보조 글자가 시작하는 x */
export const noteX = (label: string) => MARGIN + chipW(label) + 8;

/** 호출 스택 줄의 값 */
export const stackText = (s: DpState) => s.stack.map((k) => `fib(${k})`).join(" ");
