// BFS 장면의 배치 값(viewBox 단위). 장면 부품과 배치 검사 테스트가 함께 쓴다.
// 코드 패널 옆(본문 폭의 3/5)에 들어가므로 폭 400 으로 작게 잡는다.

export const VIEW_W = 400;
/** 그래프 시나리오 높이 (그래프, 큐, 배열 표) */
export const GRAPH_H = 304;
/** 미로 시나리오 높이 (격자, 큐) */
export const GRID_H = 236;

/* 그래프 */
export const NODE_R = 18;
/** A, B, C, D, E 의 중심 */
export const NODE_POS: readonly { x: number; y: number }[] = [
  { x: 56, y: 76 },
  { x: 150, y: 32 },
  { x: 150, y: 120 },
  { x: 244, y: 76 },
  { x: 338, y: 76 },
];

/* 큐 띠 */
export const QUEUE_LABEL_X = 16;
export const QUEUE_X = 80;
export const QUEUE_CELL = 40;
export const QUEUE_GAP = 4;
export const QUEUE_H = 26;
export const GRAPH_QUEUE_Y = 160;
export const GRID_QUEUE_Y = 186;
export const queueX = (i: number) => QUEUE_X + i * (QUEUE_CELL + QUEUE_GAP);
/** 띠에 들어가는 칸 수 */
export const QUEUE_SLOTS = Math.floor(
  (VIEW_W - 16 - QUEUE_X + QUEUE_GAP) / (QUEUE_CELL + QUEUE_GAP),
);

/* 배열 표 (marked, distTo, edgeTo) */
export const TABLE_Y = 214;
export const TABLE_LABEL_X = 16;
export const TABLE_X = 96;
export const TABLE_CELL = 44;
export const TABLE_ROW = 22;
export const tableX = (i: number) => TABLE_X + i * TABLE_CELL;

/* 미로 */
export const GRID_X = 16;
export const GRID_Y = 12;
export const GRID_CELL = 40;
export const LEGEND_X = 236;
