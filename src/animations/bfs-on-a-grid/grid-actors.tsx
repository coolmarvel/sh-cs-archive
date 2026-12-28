// 격자 장면들이 함께 쓰는 그리기 (DSA-001). 칸은 납작한 상자, 벽은 솟은 어두운 상자다.
import { Block, type Point, type StageView, type Tone } from "@/components/stage";
import { at, cell, type Cell, type Grid } from "./grid";

export interface GridLook {
  x: number;
  y: number;
  /** 칸 사이 간격 */
  dx: number;
  dy: number;
  /** 칸의 크기 */
  w: number;
  h: number;
  size?: number;
  tone: (x: Cell) => Tone;
  label?: (x: Cell) => string | undefined;
  lift?: (x: Cell) => boolean;
  dim?: (x: Cell) => boolean;
  /** 그리지 않을 칸 */
  skip?: (x: Cell) => boolean;
}

export const cellPlace =
  (g: Pick<Grid, "cols" | "rows">, look: Pick<GridLook, "x" | "y" | "dx" | "dy">) =>
  (x: Cell): Point => {
    const [c, r] = at(x);
    return {
      x: look.x + (c - (g.cols - 1) / 2) * look.dx,
      y: look.y + (r - (g.rows - 1) / 2) * look.dy,
    };
  };

export function gridActors(v: StageView, g: Grid, look: GridLook) {
  const place = cellPlace(g, look);
  return Array.from({ length: g.rows }, (_, r) =>
    Array.from({ length: g.cols }, (_, c) => cell(c, r)),
  )
    .flat()
    .filter((x) => !look.skip?.(x))
    .map((x) => {
      const wall = g.walls.has(x);
      const p = place(x);
      return (
        <Block
          key={`c${x}`}
          x={p.x}
          y={p.y}
          w={look.w}
          h={look.h}
          depth={wall ? v.pick(12, 7) : v.pick(5, 3)}
          size={look.size ?? v.pick(23, 16)}
          mono
          label={wall ? undefined : look.label?.(x)}
          tone={wall ? "dark" : look.tone(x)}
          lift={look.lift?.(x) ?? false}
          dim={look.dim?.(x) ?? false}
        />
      );
    });
}
