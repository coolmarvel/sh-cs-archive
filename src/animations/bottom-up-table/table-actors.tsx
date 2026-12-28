// 표 그리기 (DSA-008). 칸은 납작한 상자이고 아직 채우지 않은 칸은 점선이다. 배낭과 편집 거리 장면도 함께 쓴다.
import { Block, Say, type Point, type StageView, type Tone } from "@/components/stage";

export interface CellLook {
  text?: string;
  sub?: string;
  tone: Tone;
  lift?: boolean;
  dim?: boolean;
}

export interface TableLook {
  /** 칸들의 가운데. 머리글은 넣지 않는다 */
  x: number;
  y: number;
  rows: number;
  cols: number;
  dx: number;
  dy: number;
  w: number;
  h: number;
  size?: number;
  cell: (r: number, c: number) => CellLook;
  colHead?: (c: number) => string;
  rowHead?: (r: number) => string;
  headSize?: number;
  /** 머리글 가운데 밝게 볼 것 */
  headTone?: (kind: "row" | "col", i: number) => Exclude<Tone, "ghost" | "dark"> | undefined;
  mono?: boolean;
}

export const tablePlace =
  (look: Pick<TableLook, "x" | "y" | "rows" | "cols" | "dx" | "dy">) =>
  (r: number, c: number): Point => ({
    x: look.x + (c - (look.cols - 1) / 2) * look.dx,
    y: look.y + (r - (look.rows - 1) / 2) * look.dy,
  });

export function tableActors(v: StageView, look: TableLook) {
  const at = tablePlace(look);
  const headSize = look.headSize ?? v.pick(18, 13);
  const { colHead, rowHead } = look;
  const range = (n: number) => Array.from({ length: n }, (_, i) => i);
  return [
    ...(colHead
      ? range(look.cols).map((c) => (
          <Say
            key={`hc${c}`}
            x={at(0, c).x}
            y={at(0, c).y - look.h / 2 - v.pick(22, 16)}
            size={headSize}
            text={colHead(c)}
            tone={look.headTone?.("col", c)}
            dim={!look.headTone?.("col", c)}
          />
        ))
      : []),
    ...(rowHead
      ? range(look.rows).map((r) => (
          <Say
            key={`hr${r}`}
            x={at(r, 0).x - look.w / 2 - v.pick(16, 8)}
            y={at(r, 0).y}
            size={headSize}
            text={rowHead(r)}
            anchor="end"
            tone={look.headTone?.("row", r)}
            dim={!look.headTone?.("row", r)}
          />
        ))
      : []),
    ...range(look.rows).flatMap((r) =>
      range(look.cols).map((c) => {
        const p = at(r, c);
        const me = look.cell(r, c);
        return (
          <Block
            key={`c${r}-${c}`}
            x={p.x}
            y={p.y}
            w={look.w}
            h={look.h}
            depth={v.pick(5, 3)}
            size={look.size ?? v.pick(23, 16)}
            mono={look.mono ?? true}
            label={me.text}
            sub={me.sub}
            tone={me.tone}
            lift={me.lift ?? false}
            dim={me.dim ?? false}
          />
        );
      }),
    ),
  ];
}
