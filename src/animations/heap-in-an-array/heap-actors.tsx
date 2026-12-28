// 힙 장면들이 함께 쓰는 그리기 (DSA-004). 위는 나무, 아래는 같은 값이 든 배열이다.
// 노드의 자리는 배열의 번호로만 정한다. 값이 자리를 바꾸면 나무와 배열에서 함께 움직인다.
import { Block, Say, Wire, type StageView, type Tone } from "@/components/stage";
import { depthOf, parentOf, type Item } from "./heap";

export interface HeapLook {
  tone: (i: number) => Tone;
  dim?: (i: number) => boolean;
  lift?: (i: number) => boolean;
  /** 부모에게서 i 칸으로 오는 선의 색. 없으면 보통 선 */
  wire?: (i: number) => Tone | null;
  /** 앞의 몇 칸이 힙인가. 뒤는 배열에만 보인다 */
  size?: number;
  /** 배열에 자리를 잡아 둘 칸의 수. 빈 칸은 점선으로 */
  slots?: number;
  /** 나무의 층 수. 층이 바뀌어도 자리가 흔들리지 않게 처음부터 정한다 */
  levels?: number;
  /** 나무의 노드 왼쪽에도 번호를 적는다. 네 층이면 자리가 없어 넓은 화면에서만 */
  numbers?: boolean;
  /** 나무 위나 아래에 더 둘 높이 */
  above?: number;
  below?: number;
}

export function heapPlace(v: StageView, look: Pick<HeapLook, "levels" | "above" | "below">) {
  const levels = look.levels ?? 3;
  const node = { w: v.pick(74, levels > 3 ? 41 : 50), h: v.pick(50, 36) };
  const cellH = v.pick(50, 38);
  const level = v.pick(levels > 3 ? 72 : 88, levels > 3 ? 56 : 68);
  const gap = v.pick(levels > 3 ? 54 : 66, 46);
  const numbers = v.pick(34, 26);
  const above = look.above ?? 0;
  const below = look.below ?? 0;
  const total = above + node.h + (levels - 1) * level + gap + cellH + numbers + below;
  const top = (v.h - total) / 2 + above + node.h / 2;
  const stripY = top + (levels - 1) * level + node.h / 2 + gap + cellH / 2;
  const wide = v.pick(levels > 3 ? 840 : 720, 372);
  return {
    node,
    cellH,
    top,
    stripY,
    level,
    /** 나무에서 i 번의 자리 */
    at: (i: number) => {
      const d = depthOf(i);
      const many = 2 ** d;
      return { x: v.cx + ((i - (many - 1) - (many - 1) / 2) * wide) / many, y: top + d * level };
    },
    /** 배열에서 i 번의 자리 */
    cell: (i: number, slots: number) => {
      const step = Math.min(v.pick(84, 52), v.pick(880, 376) / slots);
      return { x: v.cx + (i - (slots - 1) / 2) * step, y: stripY, w: step - v.pick(6, 3) };
    },
  };
}

export function heapActors(v: StageView, items: readonly Item[], look: HeapLook) {
  const place = heapPlace(v, look);
  const size = look.size ?? items.length;
  const slots = look.slots ?? items.length;
  const { w, h } = place.node;
  return [
    ...items.slice(1, size).map((_, k) => {
      const i = k + 1;
      const from = place.at(parentOf(i));
      const to = place.at(i);
      const tone = look.wire?.(i) ?? null;
      return (
        <Wire
          key={`w${i}`}
          from={{ x: from.x, y: from.y + h / 2 }}
          to={{ x: to.x, y: to.y - h / 2 }}
          tone={tone ?? "idle"}
          active={tone !== null}
          arrow={false}
        />
      );
    }),
    ...items.slice(0, size).map((item, i) => {
      const p = place.at(i);
      return (
        <Block
          key={`n${item.id}`}
          x={p.x}
          y={p.y}
          w={w}
          h={h}
          depth={v.pick(8, 5)}
          size={v.pick(25, 17)}
          label={item.label ?? String(item.key)}
          tone={look.tone(i)}
          dim={look.dim?.(i) ?? false}
          lift={look.lift?.(i) ?? false}
        />
      );
    }),
    ...(look.numbers && !(v.narrow && (look.levels ?? 3) > 3)
      ? items.slice(0, size).map((_, i) => {
          const p = place.at(i);
          return (
            <Say
              key={`at${i}`}
              x={p.x - w / 2 - v.pick(14, 10)}
              y={p.y}
              size={v.pick(16, 12)}
              mono
              text={String(i)}
              dim
            />
          );
        })
      : []),
    ...Array.from({ length: slots }, (_, i) => {
      const c = place.cell(i, slots);
      return (
        <Say
          key={`no${i}`}
          x={c.x}
          y={place.stripY + place.cellH / 2 + v.pick(22, 17)}
          size={v.pick(16, 12)}
          mono
          text={String(i)}
          dim
        />
      );
    }),
    ...Array.from({ length: Math.max(0, slots - items.length) }, (_, k) => {
      const c = place.cell(items.length + k, slots);
      return (
        <Block
          key={`free${items.length + k}`}
          x={c.x}
          y={c.y}
          w={c.w}
          h={place.cellH}
          depth={0}
          tone="ghost"
        />
      );
    }),
    ...items.map((item, i) => {
      const c = place.cell(i, slots);
      return (
        <Block
          key={`c${item.id}`}
          x={c.x}
          y={c.y}
          w={c.w}
          h={place.cellH}
          depth={v.pick(7, 4)}
          size={v.pick(23, 16)}
          label={item.label ?? String(item.key)}
          tone={look.tone(i)}
          dim={look.dim?.(i) ?? false}
          lift={look.lift?.(i) ?? false}
        />
      );
    }),
  ];
}
