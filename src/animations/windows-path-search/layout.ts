// 윈도우 실행 파일 찾기 장면의 배치 값(viewBox 단위). 장면 부품과 배치 검사 테스트가 함께 쓴다.

export const VIEW_W = 660;
export const CMD_Y = 22;
export const ENV_Y = 42;
export const HEAD_Y = 66;
export const ROW_Y = 74;
export const ROW_H = 28;
/** 결과 줄까지 포함한 높이: 줄 수에 따라 */
export const viewHeight = (rows: number) => ROW_Y + rows * ROW_H + 40;

export const IDX_X = 24;
export const ROLE_X = 44;
export const DIR_X = 156;
export const CHIP_X = 330;
export const CHIP_W = 42;
export const CHIP_GAP = 4;
export const CHIP_H = 20;
export const FILES_X = 520;
export const chipX = (i: number) => CHIP_X + i * (CHIP_W + CHIP_GAP);
