"use client";

// 칸 줄: 바이트, 비트, 글자처럼 이어진 칸을 한 줄에 놓는다. 칸의 사이는 늘 같고, 묶음이 바뀌는 곳만 벌어진다.
//   <Cells id="byte" x={v.cx} y={200} w={56} h={66} size={25}
//     cells={[{ label: "03", tone: "focus" }, { label: "4B", group: 1, foot: "K" }]} />
import type { ReactNode } from "react";
import { Block, Say, type BlockProps, type SayProps } from "./actors";
import { WIDE_VIEW, lay, type StageView } from "./view";

export interface Cell extends Pick<
  BlockProps,
  "label" | "sub" | "tone" | "lift" | "dim" | "mono" | "from"
> {
  /** 단계가 바뀌어도 같은 이름 (기본: 몇 번째 칸인가) */
  id?: string | number;
  /** 이 칸의 폭 (기본: 줄의 w) */
  w?: number;
  /** 앞 칸과 묶음이 다르면 사이를 벌린다 */
  group?: number;
  /** 칸 밑에 적는 글자 */
  foot?: string;
  footTone?: SayProps["tone"];
}

interface RowShape {
  /** 줄의 가운데. start 를 켜면 줄의 왼쪽 끝 */
  x: number;
  start?: boolean;
  w: number;
  /** 칸과 칸 사이, 묶음과 묶음 사이 */
  near?: number;
  apart?: number;
  cells: readonly Pick<Cell, "w" | "group">[];
}

/** 칸마다의 자리와 폭. 칸을 가리키는 선과 이름표가 이 자리를 쓴다 */
export function cellSpots({ x, start, w, near = 4, apart = 20, cells }: RowShape) {
  const widths = cells.map((cell) => cell.w ?? w);
  const gaps = cells.slice(1).map((cell, i) => (cell.group === cells[i].group ? near : apart));
  const wide = [...widths, ...gaps].reduce((sum, n) => sum + n, 0);
  return lay(start ? x + wide / 2 : x, widths, gaps);
}

/** a 번째부터 b 번째까지의 칸을 덮는 자리와 폭 */
export function cover(spots: readonly { x: number; w: number }[], a: number, b: number) {
  const left = spots[a].x - spots[a].w / 2;
  const right = spots[b].x + spots[b].w / 2;
  return { x: (left + right) / 2, w: right - left };
}

export function Cells(
  {
    id,
    y,
    h,
    size,
    footSize = size * 0.8,
    cells,
    ...shape
  }: Omit<RowShape, "cells"> & {
    /** 줄의 이름. 칸의 key 앞에 붙는다 */
    id: string;
    y: number;
    h: number;
    size: number;
    footSize?: number;
    cells: readonly Cell[];
  },
  v: StageView = WIDE_VIEW,
): ReactNode {
  return cellSpots({ ...shape, cells }).map((spot, i) => {
    const { id: name = i, foot, footTone, label, sub, tone, lift, dim, mono, from } = cells[i];
    const face = { label, sub, tone, lift, dim, mono, from };
    return [
      <Block key={`${id}-${name}`} {...spot} y={y} h={h} size={size} {...face} />,
      foot ? (
        <Say
          key={`${id}-foot-${name}`}
          x={spot.x}
          y={y + h / 2 + footSize * v.pick(0.95, 0.9)}
          text={foot}
          size={footSize}
          tone={footTone}
          mono={mono !== false}
        />
      ) : null,
    ];
  });
}
