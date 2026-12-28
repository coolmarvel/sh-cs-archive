// 깊이 우선 탐색 장면들이 함께 쓰는 색 정하기와 길 지도 그리기 (DSA-002).
// 파랑이 지금 서 있는 곳, 보라가 되돌아갈 길, 초록이 다 보고 나온 곳, 회색이 아직 안 가 본 곳이다.
import type { Point, StageView, Tone } from "@/components/stage";
import { graphActors, mapPlace } from "../graph-dots-and-lines/graph-actors";
import { MAP, type Id } from "../graph-dots-and-lines/graph";
import { onPath } from "./walk";

export interface Standing {
  path: readonly Id[];
  left: readonly Id[];
}

export const standTone =
  (s: Standing) =>
  (id: Id): Tone =>
    s.path[s.path.length - 1] === id
      ? "active"
      : s.path.includes(id)
        ? "violet"
        : s.left.includes(id)
          ? "done"
          : "idle";

export interface MapLook {
  cx: number;
  cy: number;
  col: number;
  row: number;
  w: number;
  h: number;
}

/** 길 지도 위에 지금 서 있는 곳과 온 길을 그린다 */
export function mapActors(v: StageView, s: Standing, look: MapLook) {
  const at: (id: Id) => Point = mapPlace(look.cx, look.cy, look.col, look.row);
  return graphActors(v, MAP.dots, MAP.lines, {
    at,
    w: look.w,
    h: look.h,
    tone: standTone(s),
    lift: (id) => s.path[s.path.length - 1] === id,
    line: (a, b) => {
      const on = onPath(s.path, a, b);
      return { tone: on ? "violet" : "idle", on };
    },
  });
}
