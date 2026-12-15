// 리눅스 권한 장면 두 개의 배치 값(viewBox 단위). 장면 부품과 배치 검사 테스트가 함께 쓴다.

/* 접근 검사 장면 */
export const ACCESS_W = 640;
export const ACCESS_H = 254;
export const PATH_X = 16;
export const OWNER_X = 200;
export const MODE_X = 288;
export const MODE_CELL = 16;
/** 묶음 사이 간격 */
export const MODE_GROUP_GAP = 8;
export const STATUS_X = 520;
export const ROW_Y = 50;
export const ROW_H = 36;
export const STRIP_Y = ROW_Y + 4 * ROW_H + 14;

/** 모드 칸 x: 묶음 g(0 소유자, 1 그룹, 2 그 밖), 비트 b(0 r, 1 w, 2 x). 종류 칸 다음부터 */
export function modeCellX(g: number, b: number): number {
  return MODE_X + MODE_CELL + MODE_GROUP_GAP + g * (3 * MODE_CELL + MODE_GROUP_GAP) + b * MODE_CELL;
}

/** 아래 판단 띠의 세 칸 */
export function stripBoxes(): { x: number; w: number }[] {
  const gap = 8;
  const w = (ACCESS_W - 32 - 2 * gap) / 3;
  return [0, 1, 2].map((i) => ({ x: 16 + i * (w + gap), w }));
}

/* 숫자 모드와 umask 장면 */
export const MODE_W = 640;
export const BIT_X = 220;
export const BIT_CELL = 30;
export const BIT_GAP = 4;
export const BIT_TRIPLE_GAP = 14;
export const BIT_ROW_Y = 50;
export const BIT_ROW_H = 32;

/** 장면 높이: 시나리오에서 가장 많은 줄 수에 맞춘다 (754 풀기 2줄, umask 5줄) */
export function modeHeight(rows: number): number {
  return BIT_ROW_Y + rows * BIT_ROW_H + 4;
}

/** 빼기 줄 끝의 판정 글자 x */
export const VERDICT_X = BIT_X + 3 * (3 * BIT_CELL + 2 * BIT_GAP) + 2 * BIT_TRIPLE_GAP + 12;

export function bitX(g: number, b: number): number {
  return BIT_X + g * (3 * BIT_CELL + 2 * BIT_GAP + BIT_TRIPLE_GAP) + b * (BIT_CELL + BIT_GAP);
}
