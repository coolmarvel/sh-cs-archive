// 다익스트라 장면의 배치 값(viewBox 단위). 그래프 자리와 표 열은 BFS 장면, 띠와 아래 줄 자리는 DFS 장면과 같고
// 큐 칸만 "(11,E)" 가 들어가게 넓다.
import { STRIP_X } from "@/animations/dfs/layout";

export const PQ_CELL = 52;
export const PQ_GAP = 4;
export const pqX = (i: number) => STRIP_X + i * (PQ_CELL + PQ_GAP);
/** 꺼낸 항목 1 + 큐에 많아야 3 */
export const PQ_MAX = 4;

/** 간선 무게 상자 */
export const W_BOX_W = 22;
export const W_BOX_H = 16;

/** 방향 간선 화살촉 길이 */
export const ARROW_LEN = 9;
