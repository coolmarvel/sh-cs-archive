// 옛 DFS 장면의 배치 값(viewBox 단위). 이제 옛 다익스트라 장면만 쓴다. 그래프 자리, 표 열은 옛 BFS 장면(`@/animations/bfs/layout`)과 같고
// 띠는 이름이 더 긴 만큼("call stack", "path deque") 표 열에 맞춰 오른쪽에서 시작한다.

export const VIEW_W = 400;
export const VIEW_H = 324;

/* 띠: 호출 스택, 스택, pathTo 의 덱 */
export const STRIP_LABEL_X = 16;
export const STRIP_X = 96;
export const STRIP_CELL = 40;
export const STRIP_GAP = 4;
export const STRIP_H = 26;
export const STRIP_Y = 160;
export const stripX = (i: number) => STRIP_X + i * (STRIP_CELL + STRIP_GAP);
/** 띠에 들어가는 칸 수 */
export const STRIP_SLOTS = Math.floor(
  (VIEW_W - 16 - STRIP_X + STRIP_GAP) / (STRIP_CELL + STRIP_GAP),
);

/* 배열 표 (marked, edgeTo 또는 DFS, BFS 의 edgeTo) */
export const TABLE_Y = 214;

/* 아래 두 줄: 방문 순서와 끝난 순서, 또는 DFS 길과 BFS 길 */
export const ORDER_Y = 296;
export const POST_Y = 314;
