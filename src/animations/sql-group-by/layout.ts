// GROUP BY 장면의 배치 값(viewBox 단위). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 코드 패널 옆 장면이라 폭 400 (조인 장면과 같은 틀). 왼쪽 위 직원 표, 오른쪽 위 무리 표,
// 왼쪽 아래 결과 표, 오른쪽 아래 판정 칸.

export const VIEW_W = 400;
export const VIEW_H = 300;

export const SQL_Y = 16;
export const TITLE_Y = 40;
export const HEAD_Y = 48;
export const HEAD_H = 20;
export const ROW_H = 24;
export const rowTop = (i: number) => HEAD_Y + HEAD_H + i * ROW_H;

/** 직원 표: name, dept_id, salary */
export const E_X = 12;
export const E_COLS = [52, 60, 60] as const;
export const E_W = E_COLS[0] + E_COLS[1] + E_COLS[2];

/** 무리 표(해시 표 또는 누적값): key, count, sum */
export const G_X = 232;
export const G_COLS = [52, 52, 52] as const;
export const G_W = G_COLS[0] + G_COLS[1] + G_COLS[2];

/** 결과 표: dept_id, count(*), sum */
export const R_X = 12;
export const R_COLS = [60, 60, 52] as const;
export const R_TITLE_Y = 186;
export const R_HEAD_Y = 194;
export const resultTop = (i: number) => R_HEAD_Y + HEAD_H + i * ROW_H;

/** 판정 칸: 무리 표 아래 가운데 */
export const PANEL_X = G_X + G_W / 2;
export const EXPR_Y = 222;
export const VERDICT_Y = 248;
