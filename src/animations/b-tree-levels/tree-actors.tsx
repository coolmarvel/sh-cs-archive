"use client";

// B-트리를 그린다 (DB-003): 맨 위 페이지가 위, 잎 페이지가 맨 아래. 색인 묶음의 장면들이 함께 쓴다.
// 위 페이지의 칸에는 아래 페이지에서 가장 작은 손님 번호가, 잎의 칸에는 항목의 손님 번호가 적힌다.
import { Block, Wire, Zone, spread } from "@/components/stage";
import type { Point, StageView, Tone } from "@/components/stage";
import { customerOf, isLeaf, levelsOf, lowest, roomOf, sizeOf, type Page } from "./tree";

export interface TreeLook {
  /** 맨 위 페이지의 가운데 y */
  top: number;
  /** 층과 층 사이 */
  level: number;
  /** 그 페이지를 읽었거나 지금 읽는다 */
  read?: (p: Page) => boolean;
  /** 페이지 구역의 색. 없으면 읽은 것은 파랑 */
  pageTone?: (p: Page) => Tone | undefined;
  /** 잎의 항목 (주문 번호) */
  entry?: (order: number) => { tone?: Tone; lift?: boolean; dim?: boolean };
  /** 위 페이지의 칸 (아래 페이지). missing 이면 아직 적지 않은 칸이다: 점선으로 두고 잇는 선도 없다. lit 이 false 면 읽었어도 이 길로 오지 않았다 */
  slot?: (kid: Page) => {
    tone?: Tone;
    lift?: boolean;
    dim?: boolean;
    missing?: boolean;
    lit?: boolean;
  };
  /** 빈 칸을 점선으로 보인다 */
  showRoom?: boolean;
  /** 잎끼리 잇는 선. 지나온 선이면 그 방향 */
  links?: (left: Page, right: Page) => "right" | "left" | null;
  /** 새 항목이 나타날 때 출발하는 자리 */
  from?: Point;
}

interface Cell {
  key: string;
  label: string | undefined;
  tone?: Tone;
  lift?: boolean;
  dim?: boolean;
}

export const cellSize = (v: StageView) => ({
  w: v.pick(44, 21),
  h: v.pick(44, 34),
  gap: v.pick(5, 1.5),
  pad: v.pick(8, 3),
  text: v.pick(21, 13),
});

export const treePageWidth = (v: StageView, cells: number) => {
  const c = cellSize(v);
  return cells * c.w + (cells - 1) * c.gap + c.pad * 2;
};
export const treePageHeight = (v: StageView) => cellSize(v).h + cellSize(v).pad * 2;

/** 페이지마다의 가운데 자리와 칸 수 */
export function placesOf(v: StageView, root: Page, look: Pick<TreeLook, "top" | "level">) {
  const levels = levelsOf(root);
  const places = new Map<string, Point & { cells: number; w: number }>();
  const leaves = levels[levels.length - 1];
  const gap = v.pick(18, 5);
  const cellsOf = (p: Page) => Math.max(sizeOf(p), roomOf(p));
  const widths = leaves.map((p) => treePageWidth(v, cellsOf(p)));
  let x = v.cx - (widths.reduce((a, b) => a + b, 0) + gap * (leaves.length - 1)) / 2;
  leaves.forEach((p, i) => {
    const y = look.top + (levels.length - 1) * look.level;
    places.set(p.id, { x: x + widths[i] / 2, y, cells: cellsOf(p), w: widths[i] });
    x += widths[i] + gap;
  });
  // 위 페이지는 거느린 페이지들의 한가운데 위에 둔다
  for (let l = levels.length - 2; l >= 0; l--)
    for (const p of levels[l]) {
      if (isLeaf(p)) continue;
      const kids = p.kids.map((k) => places.get(k.id)!);
      places.set(p.id, {
        x: (kids[0].x + kids[kids.length - 1].x) / 2,
        y: look.top + l * look.level,
        cells: cellsOf(p),
        w: treePageWidth(v, cellsOf(p)),
      });
    }
  return places;
}

export const cellX = (v: StageView, at: Point & { cells: number }, i: number) =>
  spread(at.x, at.cells, cellSize(v).w + cellSize(v).gap, i) - v.pick(2, 0.5);

export function treeActors(v: StageView, root: Page, look: TreeLook) {
  const c = cellSize(v);
  const h = treePageHeight(v);
  const places = placesOf(v, root, look);
  const levels = levelsOf(root);
  const pages = levels.flat();
  const depth = v.pick(6, 3.5);
  const leaves = levels[levels.length - 1];
  return [
    ...pages.flatMap((p) =>
      isLeaf(p)
        ? []
        : p.kids.map((k, i) => {
            const way = look.slot?.(k);
            if (way?.missing) return null;
            const a = places.get(p.id)!;
            const b = places.get(k.id)!;
            const lit = way?.lit !== false && Boolean(look.read?.(p) && look.read?.(k));
            return (
              <Wire
                key={`down-${k.id}`}
                from={{ x: cellX(v, a, i), y: a.y + h / 2 }}
                to={{ x: b.x, y: b.y - h / 2 }}
                active={lit}
                arrow={lit}
              />
            );
          }),
    ),
    ...(look.links
      ? leaves.slice(1).map((right, i) => {
          const left = leaves[i];
          const a = places.get(left.id)!;
          const b = places.get(right.id)!;
          const y = a.y + h / 2;
          const low = y + v.pick(22, 16);
          const went = look.links!(left, right);
          const ends = [
            { x: a.x + a.w * 0.22, y },
            { x: b.x - b.w * 0.22, y },
          ];
          const [from, to] = went === "left" ? [ends[1], ends[0]] : ends;
          return (
            <Wire
              key={`side-${left.id}`}
              from={from}
              bend={[
                { x: from.x, y: low },
                { x: to.x, y: low },
              ]}
              to={to}
              active={went !== null}
              arrow={went !== null}
            />
          );
        })
      : []),
    ...pages.map((p) => {
      const at = places.get(p.id)!;
      const tone = look.pageTone?.(p);
      return (
        <Zone
          key={`page-${p.id}`}
          x={at.x}
          y={at.y}
          w={at.w}
          h={h}
          tone={tone ?? "active"}
          on={Boolean(tone) || look.read?.(p)}
        />
      );
    }),
    ...pages.flatMap((p) => {
      const at = places.get(p.id)!;
      const cells: readonly Cell[] = isLeaf(p)
        ? p.orders.map((id) => ({
            key: `entry-${id}`,
            label: String(customerOf(id)),
            ...look.entry?.(id),
          }))
        : p.kids.map((k) => {
            const { missing, tone, lift, dim } = look.slot?.(k) ?? {};
            return missing
              ? { key: `unwritten-${k.id}`, label: undefined, tone: "ghost" as const }
              : { key: `slot-${k.id}`, label: String(lowest(k)), tone, lift, dim };
          });
      return [
        ...cells.map((cell, i) => (
          <Block
            key={cell.key}
            x={cellX(v, at, i)}
            y={at.y + v.pick(1, 0.5)}
            w={c.w}
            h={c.h}
            depth={depth}
            size={c.text}
            label={cell.label}
            tone={cell.tone ?? (isLeaf(p) ? "idle" : "teal")}
            lift={cell.lift}
            dim={cell.dim}
            from={look.from}
          />
        )),
        ...(look.showRoom
          ? Array.from({ length: at.cells - cells.length }, (_, i) => (
              <Block
                key={`room-${p.id}-${cells.length + i}`}
                x={cellX(v, at, cells.length + i)}
                y={at.y + v.pick(1, 0.5)}
                w={c.w - v.pick(4, 1.5)}
                h={c.h - v.pick(4, 2)}
                tone="ghost"
              />
            ))
          : []),
      ];
    }),
  ];
}
