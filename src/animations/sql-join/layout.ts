// SQL 조인 장면의 배치 값(viewBox 단위). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 코드 패널 옆 장면이라 폭 400. 왼쪽 열에 employees 와 결과 표, 오른쪽 열에 departments 와
// (중첩 루프) 비교 칸 또는 (해시 조인) 해시 표.

export const VIEW_W = 400;
export const VIEW_H = 324;

export const SQL_Y = 16;
export const TITLE_Y = 40;
export const HEAD_Y = 48;
export const HEAD_H = 20;
export const ROW_H = 24;
export const rowTop = (i: number) => HEAD_Y + HEAD_H + i * ROW_H;

/** 왼쪽 표 employees: name, dept_id */
export const E_X = 16;
export const E_COLS = [56, 64] as const;
export const E_W = E_COLS[0] + E_COLS[1];

/** 오른쪽 표 departments: id, name */
export const D_X = 264;
export const D_COLS = [48, 64] as const;
export const D_W = D_COLS[0] + D_COLS[1];

/** 오른쪽 아래: 비교 칸(중첩 루프) */
export const PANEL_X = D_X + D_W / 2;
export const COUNT_Y = 184;
export const EXPR_Y = 214;
export const VERDICT_Y = 240;

/** 오른쪽 아래: 해시 표(키, 행). departments 와 같은 열 폭 */
export const HASH_TITLE_Y = 180;
export const HASH_HEAD_Y = 188;
export const HASH_ROW_H = 22;
export const hashTop = (k: number) => HASH_HEAD_Y + HEAD_H + k * HASH_ROW_H;
export const HASH_COUNT_Y = 296;

/** 왼쪽 아래: 결과 표 e.name, d.name */
export const R_X = 16;
export const R_COLS = [56, 64] as const;
export const R_TITLE_Y = 188;
export const R_HEAD_Y = 196;
export const resultTop = (i: number) => R_HEAD_Y + HEAD_H + i * ROW_H;
