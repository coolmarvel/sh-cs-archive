// 리눅스 경로 장면의 배치 값(viewBox 단위)과 배치 계산. 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 위 띠: 경로 조각 사슬(또는 마운트 장면의 명령 줄). 왼쪽: 디렉터리 나무(가지선 포함). 오른쪽: 마운트 표와 지금 상태.
import type { FsRow, FsState } from "./frames";

export const VIEW_W = 640;
/** 위 띠(경로 조각 사슬, 명령 줄)의 칸 위쪽, 높이, 글자 기준선 */
export const BAND_TOP = 10;
export const CHIP_H = 20;
export const BAND_BASE = BAND_TOP + 14;
/** 조각 사이 "/" 자리 폭 */
export const CHIP_GAP = 14;
/** 나무 첫 줄 글자 기준선, 줄 높이, 들여쓰기 */
export const TREE_TOP = 66;
export const ROW_H = 19;
export const TREE_X = 16;
export const INDENT = 18;
/** 지금 줄 강조 막대의 왼쪽과 폭 */
export const BAR_X = TREE_X - 8;
export const BAR_W = 286;
/** 마운트 연결선이 세로로 내려가는 골 (막대 오른쪽과 오른쪽 칸 사이) */
export const GUTTER_X = BAR_X + BAR_W + 6;
export const PANEL_X = 316;
export const COL_SOURCE = PANEL_X + 100;
export const COL_TYPE = PANEL_X + 196;
export const MOUNT_HEAD_Y = TREE_TOP + 22;
export const MOUNT_TOP = MOUNT_HEAD_Y + 20;
export const MOUNT_ROW = 22;
/** 나무가 가장 길 때(17줄)에 맞춘 고정 높이. 단계마다 그림 크기가 바뀌지 않게 */
export const MAX_ROWS = 17;
export const VIEW_H = TREE_TOP + (MAX_ROWS - 1) * ROW_H + 14;

/** mono 글자 폭 어림값: 한글은 글자 크기만큼, 그 밖은 0.6배 */
export function monoWidth(text: string, size: number): number {
  let w = 0;
  for (const ch of text) w += /[ㄱ-힣]/.test(ch) ? size : size * 0.6;
  return Math.round(w);
}

export function rowBaseline(index: number): number {
  return TREE_TOP + index * ROW_H;
}

/** 나무 한 줄의 색 칩 왼쪽 x */
export function rowX(row: FsRow): number {
  return TREE_X + row.depth * INDENT;
}

export interface Guide {
  /** 이 가지선이 이어 주는 줄(자식)의 경로 */
  path: string;
  /** 세로선: 부모 칩 가운데에서 자식 줄 높이까지 */
  x: number;
  y1: number;
  y2: number;
  /** 가로선 끝 (자식 칩 바로 왼쪽) */
  x2: number;
  /** 지나온 길이면 강조 */
  walked: boolean;
  /** 가려진 항목으로 가는 가지 */
  hidden: boolean;
}

/** `tree` 명령처럼 부모 칩에서 자식 칩으로 내려오는 가지선. 지나온 길은 강조한다 */
export function treeGuides(state: FsState): Guide[] {
  const out: Guide[] = [];
  const on = new Set([...state.visited, ...(state.current ? [state.current] : [])]);
  state.rows.forEach((row, i) => {
    if (row.depth === 0) return;
    let p = i - 1;
    while (p >= 0 && state.rows[p].depth !== row.depth - 1) p--;
    if (p < 0) return;
    const parent = state.rows[p];
    const x = rowX(parent) + 5;
    out.push({
      path: row.path,
      x,
      y1: rowBaseline(p) + 1,
      y2: rowBaseline(i) - 5,
      x2: rowX(row) - 2,
      walked: on.has(row.path) && on.has(parent.path),
      hidden: row.hidden === true,
    });
  });
  return out;
}

export type ChipState = "start" | "done" | "current" | "todo" | "error";

export interface Chip {
  text: string;
  state: ChipState;
  x: number;
  w: number;
}

/** 경로 조각 사슬 배치: [시작점] / [처리한 조각...] / [지금 조각] / [남은 조각...] */
export function chainChips(state: FsState, startX: number): Chip[] {
  const chain = state.chain;
  if (!chain) return [];
  const items: { text: string; state: ChipState }[] = [
    { text: chain.start, state: chain.name === null ? "current" : "start" },
    ...chain.done.map((t) => ({ text: t, state: "done" as const })),
    ...(chain.name !== null
      ? [{ text: chain.name, state: state.error ? ("error" as const) : ("current" as const) }]
      : []),
    ...chain.queue.map((t) => ({ text: t, state: "todo" as const })),
  ];
  let x = startX;
  return items.map((item) => {
    const w = monoWidth(item.text, 12) + 14;
    const chip = { ...item, x, w };
    x += w + CHIP_GAP;
    return chip;
  });
}

/** 마운트 연결선: 마운트 지점 줄 글자 끝에서 골까지 가로, 골을 따라 세로, 마운트 표 줄까지 가로 */
export function mountLink(rowIndex: number, row: FsRow, label: string, tableIndex: number) {
  const y1 = rowBaseline(rowIndex) - 5;
  const y2 = MOUNT_TOP + tableIndex * MOUNT_ROW - 5;
  const x1 = rowX(row) + 16 + monoWidth(label, 13) + 6;
  return { x1, y1, y2, d: `M${x1} ${y1} H${GUTTER_X} V${y2} H${PANEL_X - 8}` };
}
