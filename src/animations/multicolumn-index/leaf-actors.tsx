"use client";

// 색인의 잎을 나란히 그린다 (DB-003). 항목 하나는 칸 여러 개로 된 줄이다. 넓은 화면은 한 줄에 넷, 좁은 화면은 둘씩 두 줄.
import { Block, Zone, spread } from "@/components/stage";
import type { StageView, Tone } from "@/components/stage";

export interface LeafEntry {
  key: string;
  /** 칸마다의 글자 */
  cells: readonly string[];
  tone: Tone;
  lift?: boolean;
  dim?: boolean;
}

export interface LeafSize {
  w: number;
  h: number;
  /** 잎 전체가 차지하는 높이 */
  tall: number;
  gap: number;
  columns: number;
}

const inner = (v: StageView) => ({
  head: v.pick(46, 32),
  row: v.pick(48, 32),
  space: v.pick(10, 7),
  foot: v.pick(15, 10),
  pad: v.pick(13, 10),
  between: v.pick(8, 6),
});

export function leafSize(v: StageView, leaves: number, perLeaf: number): LeafSize {
  const m = inner(v);
  const h = m.head + perLeaf * m.row + (perLeaf - 1) * m.space + m.foot;
  const columns = v.pick(leaves, 2);
  const gap = v.pick(18, 14);
  const lines = Math.ceil(leaves / columns);
  return { w: v.pick(206, 181), h, tall: lines * h + (lines - 1) * gap, gap, columns };
}

export function leaves(p: {
  v: StageView;
  top: number;
  leaves: readonly (readonly LeafEntry[])[];
  perLeaf: number;
  name: (n: number) => string;
  /** 지금 읽는 잎 */
  on: (n: number) => boolean;
  mono?: boolean;
}) {
  const { v } = p;
  const m = inner(v);
  const size = leafSize(v, p.leaves.length, p.perLeaf);
  return p.leaves.flatMap((entries, n) => {
    const x = spread(v.cx, size.columns, size.w + size.gap, n % size.columns);
    const top = p.top + Math.floor(n / size.columns) * (size.h + size.gap);
    return [
      <Zone
        key={`leaf${n}`}
        x={x}
        y={top + size.h / 2}
        w={size.w}
        h={size.h}
        label={p.name(n + 1)}
        size={v.pick(18, 13.5)}
        on={p.on(n)}
        tone="active"
      />,
      ...entries.flatMap((e, i) => {
        const wide = size.w - m.pad * 2 - v.pick(6, 4);
        const w = (wide - (e.cells.length - 1) * m.between) / e.cells.length;
        const y = top + m.head + i * (m.row + m.space) + m.row / 2;
        return e.cells.map((label, c) => (
          <Block
            key={`${e.key}-${c}`}
            x={x - v.pick(3, 2) - wide / 2 + w / 2 + c * (w + m.between)}
            y={y}
            w={w}
            h={m.row}
            depth={v.pick(7, 5)}
            size={v.pick(19, 14)}
            mono={p.mono ?? false}
            tone={e.tone}
            lift={e.lift}
            dim={e.dim}
            label={label}
          />
        ));
      }),
    ];
  });
}
