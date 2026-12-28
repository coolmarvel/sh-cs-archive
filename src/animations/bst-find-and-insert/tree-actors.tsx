// 이진 탐색 트리 장면들이 함께 쓰는 그리기 (DSA-009). 가로 자리는 값의 차례, 세로 자리는 층이다.
// 그래서 회전하면 노드가 위아래로만 움직인다.
import { Block, Wire, spread, type StageView, type Tone } from "@/components/stage";
import type { Spot } from "./tree";

export interface TreeLook {
  /** 왼쪽부터 놓을 노드의 이름표. 이 장면에 나오는 것을 모두 적어 자리를 잡아 둔다 */
  columns: readonly string[];
  /** 맨 위 노드의 가운데 높이 */
  top: number;
  /** 층 사이 */
  level: number;
  tone: (s: Spot) => Tone;
  dim?: (s: Spot) => boolean;
  lift?: (s: Spot) => boolean;
  /** 부모에게서 이 노드로 오는 선을 밝힐까 */
  lit?: (s: Spot) => boolean;
  /** 밝힌 선의 색 (기본 파랑) */
  litTone?: Tone;
  /** 노드 상자의 크기. 층이 많은 나무는 납작하게 */
  node?: { w: number; h: number };
  /** 비어 있는 자리 (찾다가 멈춘 곳) */
  empty?: { column: string; depth: number; parent: string } | null;
}

/** 노드 상자의 크기. 여덟 칸까지 좁은 화면에 들어간다 */
export const nodeSize = (v: StageView) => ({ w: v.pick(76, 41), h: v.pick(54, 36) });

export function treePlace(v: StageView, look: Pick<TreeLook, "columns" | "top" | "level">) {
  const gap = v.pick(
    Math.min(112, 880 / look.columns.length),
    Math.min(58, 376 / look.columns.length),
  );
  return (column: string, depth: number) => ({
    x: spread(v.cx, look.columns.length, gap, look.columns.indexOf(column)),
    y: look.top + depth * look.level,
  });
}

export function treeActors(v: StageView, spots: readonly Spot[], look: TreeLook) {
  const at = treePlace(v, look);
  const { w, h } = look.node ?? nodeSize(v);
  const byId = new Map(spots.map((s) => [s.id, s]));
  const wire = (
    id: string,
    from: Spot,
    to: { x: number; y: number },
    on: boolean,
    faded: boolean,
  ) => (
    <Wire
      key={`w${id}`}
      from={{ x: at(from.id, from.depth).x, y: at(from.id, from.depth).y + h / 2 }}
      to={{ x: to.x, y: to.y - h / 2 }}
      tone={on ? (look.litTone ?? "active") : "idle"}
      active={on}
      dim={faded}
    />
  );
  const empty = look.empty ?? null;
  const emptyAt = empty ? at(empty.column, empty.depth) : null;
  const emptyParent = empty ? byId.get(empty.parent) : undefined;
  return [
    ...spots.flatMap((s) => {
      const parent = s.parent ? byId.get(s.parent) : undefined;
      return parent
        ? [wire(s.id, parent, at(s.id, s.depth), look.lit?.(s) ?? false, look.dim?.(s) ?? false)]
        : [];
    }),
    ...(empty && emptyAt && emptyParent
      ? [
          wire("empty", emptyParent, emptyAt, true, false),
          <Block key="empty" x={emptyAt.x} y={emptyAt.y} w={w} h={h} depth={0} tone="ghost" />,
        ]
      : []),
    ...spots.map((s) => {
      const p = at(s.id, s.depth);
      return (
        <Block
          key={s.id}
          x={p.x}
          y={p.y}
          w={w}
          h={h}
          depth={v.pick(9, 5)}
          size={v.pick(25, 17)}
          label={String(s.key)}
          tone={look.tone(s)}
          dim={look.dim?.(s) ?? false}
          lift={look.lift?.(s) ?? false}
        />
      );
    }),
  ];
}
