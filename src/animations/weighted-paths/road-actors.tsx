// 무게 있는 그래프 장면들이 함께 쓰는 그리기 (DSA-003). 점과 선은 그래프 장면의 것이고, 선의 가운데 옆에 드는 값을 적는다.
import { Say, type Point, type StageView, type Tone } from "@/components/stage";
import { lineId, type Id } from "../graph-dots-and-lines/graph";
import { graphActors, type GraphLook } from "../graph-dots-and-lines/graph-actors";
import type { Roads } from "./roads";

type Side = readonly [x: number, y: number];

export interface RoadLook extends GraphLook {
  /** 값을 적는 쪽: 선의 가운데에서 떨어지는 방향 */
  side: Readonly<Record<string, Side>>;
  /** 값의 색과 글. 없으면 기본 */
  cost?: (a: Id, b: Id, cost: number) => { tone?: Exclude<Tone, "ghost" | "dark">; text?: string };
}

export function roadActors(v: StageView, g: Roads, look: RoadLook) {
  const off = v.pick(23, 15);
  return [
    ...graphActors(
      v,
      g.dots,
      g.roads.map(([a, b]) => [a, b] as const),
      look,
    ),
    ...g.roads.map(([a, b, cost]) => {
      const p = look.at(a);
      const q = look.at(b);
      const [dx, dy] = look.side[lineId(a, b)];
      const style = look.cost?.(a, b, cost) ?? {};
      return (
        <Say
          key={`cost${lineId(a, b)}`}
          x={(p.x + q.x) / 2 + dx * off}
          y={(p.y + q.y) / 2 + dy * off}
          size={v.pick(23, 16)}
          text={style.text ?? String(cost)}
          tone={style.tone}
          mono
        />
      );
    }),
  ];
}

/** 다섯 곳의 자리: 가로 0 ~ 3, 세로 0 ~ 1 */
const TOWN_SPOT: Readonly<Record<Id, readonly [number, number]>> = {
  A: [0, 0.5],
  B: [1, 0],
  C: [1, 1],
  D: [2, 0.5],
  E: [3, 0.5],
};

export const TOWN_SIDE: Readonly<Record<string, Side>> = {
  "A-B": [-0.5, -0.9],
  "A-C": [-0.5, 0.9],
  "B-C": [1, 0],
  "B-D": [0.5, -0.9],
  "C-D": [0.5, 0.9],
  "D-E": [0, -1],
};

/** 다섯 곳을 (cx, cy) 가 가운데 오게 놓는다. col 은 가로 칸 사이, row 는 위아래 두 곳 사이 */
export const townPlace =
  (cx: number, cy: number, col: number, row: number) =>
  (id: Id): Point => ({
    x: cx + (TOWN_SPOT[id][0] - 1.5) * col,
    y: cy + (TOWN_SPOT[id][1] - 0.5) * row,
  });
