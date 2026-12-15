// 리눅스 권한 장면 두 개의 배치 값(viewBox 단위). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 두 장면 모두 넓은 배치(접근 640, 숫자 모드 520)와 좁은 배치(400)를 함께 그리고 재생기 폭으로 하나만 보인다(ADR-0008).
// 접근 검사의 좁은 배치: 위 글자를 두 줄로, 경로 칸마다 두 줄 카드(1줄 경로와 소유자:그룹, 2줄 모드 칸과 상태),
// 판단 세 칸을 세로로. 숫자 모드의 좁은 배치: 줄마다 이름표를 비트 칸 위 줄에 쓴다.

/* 접근 검사 장면 */
export const MODE_CELL = 16;
/** 묶음 사이 간격 */
export const MODE_GROUP_GAP = 8;
export const PATH_X = 16;
export const STRIP_STEP_H = 28;

export interface AccessLayout {
  w: number;
  h: number;
  narrow: boolean;
  procY: number;
  /** 연 경로 글자: 넓은 배치는 오른쪽 맞춤으로 프로세스 줄 끝에, 좁은 배치는 그 아래 줄 왼쪽에 */
  requestX: number;
  requestY: number;
  requestEnd: boolean;
  headY: number;
  rowY: number;
  rowH: number;
  /** 경로와 소유자:그룹 글자 기준선 (카드 위 기준) */
  pathDy: number;
  ownerX: number;
  /** 모드 칸 위쪽, 모드 글자와 상태 글자 기준선 (카드 위 기준) */
  modeX: number;
  cellDy: number;
  charDy: number;
  statusX: number;
  /** 지금 칸 막대와 고른 묶음 테두리가 덮는 높이 */
  barH: number;
  stripY: number;
  /** 판단 세 칸: 넓은 배치는 한 줄에 셋, 좁은 배치는 세로로 셋 */
  stripColumn: boolean;
}

export const ACCESS_WIDE: AccessLayout = {
  w: 640,
  h: 254,
  narrow: false,
  procY: 20,
  requestX: 624,
  requestY: 20,
  requestEnd: true,
  headY: 44,
  rowY: 50,
  rowH: 36,
  pathDy: 19,
  ownerX: 200,
  modeX: 288,
  cellDy: 4,
  charDy: 19,
  statusX: 520,
  barH: 30,
  stripY: 50 + 4 * 36 + 14,
  stripColumn: false,
};

const N_ROW_Y = 72;
const N_ROW_H = 58;
const N_STRIP_Y = N_ROW_Y + 4 * N_ROW_H + 8;
export const ACCESS_NARROW: AccessLayout = {
  w: 400,
  h: N_STRIP_Y + 3 * (STRIP_STEP_H + 6) + 2,
  narrow: true,
  procY: 20,
  requestX: PATH_X,
  requestY: 40,
  requestEnd: false,
  headY: 66,
  rowY: N_ROW_Y,
  rowH: N_ROW_H,
  pathDy: 17,
  ownerX: 236,
  modeX: PATH_X,
  cellDy: 26,
  charDy: 41,
  statusX: 216,
  barH: 52,
  stripY: N_STRIP_Y,
  stripColumn: true,
};

/** 모드 칸 x: 묶음 g(0 소유자, 1 그룹, 2 그 밖), 비트 b(0 r, 1 w, 2 x). 종류 칸 다음부터 */
export function modeCellX(l: AccessLayout, g: number, b: number): number {
  return (
    l.modeX + MODE_CELL + MODE_GROUP_GAP + g * (3 * MODE_CELL + MODE_GROUP_GAP) + b * MODE_CELL
  );
}

/** 고른 묶음 테두리의 위 (모드 칸보다 3 위) */
export const chosenY = (l: AccessLayout) => l.cellDy - 3;

/** 아래 판단 띠의 세 칸 */
export function stripBoxes(l: AccessLayout): { x: number; y: number; w: number }[] {
  const gap = l.stripColumn ? 6 : 8;
  if (l.stripColumn)
    return [0, 1, 2].map((i) => ({
      x: 16,
      y: l.stripY + i * (STRIP_STEP_H + gap),
      w: l.w - 32,
    }));
  const w = (l.w - 32 - 2 * gap) / 3;
  return [0, 1, 2].map((i) => ({ x: 16 + i * (w + gap), y: l.stripY, w }));
}

/* 숫자 모드와 umask 장면 */
export const BIT_CELL = 30;
export const BIT_GAP = 4;
export const BIT_TRIPLE_GAP = 14;

export interface ModeLayout {
  w: number;
  narrow: boolean;
  labelX: number;
  /** 줄 이름표 기준선 (줄 위 기준). 좁은 배치는 비트 칸 위 줄 */
  labelDy: number;
  bitX0: number;
  rowY: number;
  rowH: number;
  /** 비트 칸 위쪽과 글자 기준선 (줄 위 기준) */
  cellDy: number;
  charDy: number;
}

export const MODE_WIDE: ModeLayout = {
  w: 520,
  narrow: false,
  labelX: 16,
  labelDy: 19,
  bitX0: 132,
  rowY: 50,
  rowH: 32,
  cellDy: 2,
  charDy: 19,
};

export const MODE_NARROW: ModeLayout = {
  w: 400,
  narrow: true,
  labelX: 16,
  labelDy: 13,
  bitX0: 16,
  rowY: 50,
  rowH: 48,
  cellDy: 18,
  charDy: 35,
};

/** 비트 칸 높이 */
export const BIT_H = 24;

/** 장면 높이: 시나리오에서 가장 많은 줄 수에 맞춘다 (754 풀기 2줄, umask 5줄) */
export function modeHeight(l: ModeLayout, rows: number): number {
  return l.rowY + rows * l.rowH + 4;
}

export function bitX(l: ModeLayout, g: number, b: number): number {
  return l.bitX0 + g * (3 * BIT_CELL + 2 * BIT_GAP + BIT_TRIPLE_GAP) + b * (BIT_CELL + BIT_GAP);
}

/** 빼기 줄 끝의 판정 글자 x */
export const verdictX = (l: ModeLayout) => bitX(l, 2, 2) + BIT_CELL + 12;
