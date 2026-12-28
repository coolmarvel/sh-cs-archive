// 물음 나무 그리기 (DSA-008). 상자 하나가 물음 하나이고, 선은 그 답을 얻으려고 아래의 물음을 물었다는 뜻이다.
import { Block, Wire, type Point, type StageView, type Tone } from "@/components/stage";
import { TOP, asks, type Ask } from "./stairs";

const ALL = asks(TOP);
const isLeaf = (a: Ask) => !ALL.some((b) => b.path === `${a.path}L`);
export const LEAVES = ALL.filter(isLeaf).length;
export const LEVELS = Math.max(...ALL.map((a) => a.path.length)) + 1;

/** 물음의 가로 자리(0 ~ LEAVES - 1). 잎은 왼쪽부터 하나씩, 위의 물음은 아래 둘의 가운데 */
const COLUMN = new Map<string, number>();
ALL.filter(isLeaf).forEach((a, i) => COLUMN.set(a.path, i));
for (const a of [...ALL].reverse())
  if (!COLUMN.has(a.path))
    COLUMN.set(a.path, (COLUMN.get(`${a.path}L`)! + COLUMN.get(`${a.path}R`)!) / 2);

const MIN_COL = Math.min(...COLUMN.values());
const MAX_COL = Math.max(...COLUMN.values());

export interface TreeLook {
  cx: number;
  /** 맨 위 물음의 세로 자리 */
  top: number;
  /** 잎 사이 간격과 단 사이 간격 */
  dx: number;
  dy: number;
  w: number;
  h: number;
  size: number;
  /** 보일 물음. 없으면 그리지 않는다 */
  show: (a: Ask) => boolean;
  tone: (a: Ask) => Tone;
  sub?: (a: Ask) => string | undefined;
  lift?: (a: Ask) => boolean;
  dim?: (a: Ask) => boolean;
}

export const treePlace =
  (look: Pick<TreeLook, "cx" | "top" | "dx" | "dy">) =>
  (path: string): Point => ({
    x: look.cx + (COLUMN.get(path)! - (MIN_COL + MAX_COL) / 2) * look.dx,
    y: look.top + path.length * look.dy,
  });

export function treeActors(v: StageView, look: TreeLook) {
  const at = treePlace(look);
  const shown = ALL.filter(look.show);
  return [
    ...shown
      .filter((a) => a.path)
      .map((a) => {
        const up = at(a.path.slice(0, -1));
        const me = at(a.path);
        const ghost = look.tone(a) === "ghost";
        return (
          <Wire
            key={`w${a.path}`}
            from={{ x: up.x, y: up.y + look.h / 2 }}
            to={{ x: me.x, y: me.y - look.h / 2 }}
            broken={ghost}
            dim={ghost || (look.dim?.(a) ?? false)}
          />
        );
      }),
    ...shown.map((a) => {
      const p = at(a.path);
      return (
        <Block
          key={`n${a.path}`}
          x={p.x}
          y={p.y}
          w={look.w}
          h={look.h}
          depth={v.pick(7, 4)}
          size={look.size}
          label={String(a.n)}
          sub={look.sub?.(a)}
          tone={look.tone(a)}
          lift={look.lift?.(a) ?? false}
          dim={look.dim?.(a) ?? false}
          from={a.path ? at(a.path.slice(0, -1)) : undefined}
        />
      );
    }),
  ];
}
