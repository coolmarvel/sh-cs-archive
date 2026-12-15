// 병합 정렬과 퀵 정렬 장면의 배치 값(viewBox 단위). 코드 패널 옆(넓은 재생기)과 아래(좁은 재생기) 모두 400 폭 하나.
// 맨 위 지금 구간과 비교 누계, 구간 괄호, 배열 여섯 칸(인덱스는 아래), 병합 정렬은 그 아래 보조 배열과 손가락
// i, j, 퀵 정렬은 경계 i 와 지금 칸 j 표시. 그 아래 살아 있는 재귀 호출의 구간 막대(한 줄에 한 층), 맨 아래 색 범례.
// 이번 단계의 판단은 장면 아래 설명 줄이 말하므로 그림에 다시 쓰지 않는다.
export const VIEW_W = 400;
export const VIEW_H = 254;
export const MARGIN = 12;
export const CELL_W = 56;
export const CELL_H = 40;
export const N = 6;
export const ARRAY_X0 = (VIEW_W - N * CELL_W) / 2;
export const TITLE_Y = 18;
export const BRACKET_Y = 32;
export const K_Y = 52;
export const ARRAY_Y = 58;
export const INDEX_Y = ARRAY_Y + CELL_H + 14;
export const AUX_Y = 126;
export const FINGER_Y = AUX_Y + CELL_H + 14;
/** 퀵 정렬의 i, j 표시 줄 */
export const I_Y = INDEX_Y + 18;
export const J_Y = I_Y + 16;
/** 호출 막대: 병합 정렬은 손가락 줄 아래(많아야 3층), 퀵 정렬은 j 줄 아래(정렬된 입력에서 5층) */
export const CALL_Y = { merge: 190, quick: 158 } as const;
export const CALL_STEP = 13;
export const CALL_H = 8;
export const LEGEND_Y = 244;
export const LEGEND_BOX = 12;

export const cellX = (i: number) => ARRAY_X0 + i * CELL_W;
