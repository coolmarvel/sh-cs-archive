// 파일 서술자 표 장면의 배치 값(viewBox 단위). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 코드 패널 옆 장면이라 폭 400. 위에 친 명령, 가운데 프로세스마다 서술자 표(많아야 셋), 아래 출력 상자 둘.

export const VIEW_W = 400;
export const VIEW_H = 290;

export const CMD_Y = 18;

/* 서술자 표: 칸 번호 열 + 가리키는 곳 열 */
export const PROC_SLOTS = [8, 140, 272] as const;
export const TITLE_Y = 46;
export const ROWS_Y = 56;
export const ROW_H = 24;
export const CELL_H = 22;
export const NUM_W = 24;
export const TARGET_W = 96;
export const TABLE_W = NUM_W + TARGET_W;
export const STRIPE_W = 4;
export const rowY = (fd: number) => ROWS_Y + fd * ROW_H;

/* 출력 상자 둘: 터미널과 out.txt (파이프 시나리오는 파이프와 터미널) */
export const BOX_Y = 192;
export const BOX_H = 86;
export const BOX_W = 184;
export const BOX_X = [8, 208] as const;
export const BOX_LINE_H = 16;
