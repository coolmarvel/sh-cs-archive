// 한쪽으로만 가는 길 넷을 그리는 자리 (DSA-003). 음수가 든 장면 둘이 함께 쓴다.
import type { Point } from "@/components/stage";
import type { Id } from "../graph-dots-and-lines/graph";

const SPOT: Readonly<Record<Id, readonly [number, number]>> = {
  A: [0, 0.5],
  B: [1, 0],
  C: [1, 1],
  D: [2, 0.5],
};

export const SLOPE_SIDE = {
  "A-B": [-0.5, -0.9],
  "A-C": [-0.5, 0.9],
  "B-C": [1.3, 0],
  "B-D": [0.5, -0.9],
} as const;

export const slopePlace =
  (cx: number, cy: number, col: number, row: number) =>
  (id: Id): Point => ({ x: cx + (SPOT[id][0] - 1) * col, y: cy + (SPOT[id][1] - 0.5) * row });
