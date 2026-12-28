"use client";

// 칸 하나하나가 물건인 표 (DB-009). 같은 사실이 적힌 칸만 따로 칠하고, 표를 나누면 칸이 새 표로 옮겨 간다.
// 여러 표를 그릴 때는 drawTables 에 한꺼번에 넘긴다. 한 목록에 있어야 같은 key 의 칸이 이어서 움직인다.
import type { ReactElement } from "react";
import { Block, Say } from "@/components/stage";
import type { Point, Tone } from "@/components/stage";

export interface Cell {
  /** 어느 표에 있든 같은 칸이면 같은 key */
  key: string;
  /** 없으면 빈칸(점선) */
  text?: string;
  tone?: Tone;
  lift?: boolean;
  dim?: boolean;
  /** 처음 나타날 때 출발하는 자리 */
  from?: Point;
}
export interface Column {
  id: string;
  label: string;
  w: number;
  /** 키에 드는 열: 머리글이 보라 */
  key?: boolean;
}
export interface CellTable {
  key: string;
  title?: string;
  /** 표의 가운데 */
  x: number;
  /** 표의 맨 위 */
  top: number;
  size: number;
  cols: readonly Column[];
  rows: readonly (readonly Cell[])[];
}

const gapOf = (size: number) => size * 0.32;
const headOf = (t: Pick<CellTable, "title" | "size">) =>
  (t.title ? t.size * 1.5 : 0) + t.size * 1.65;

export const tableWidth = (cols: readonly { w: number }[], size: number) =>
  cols.reduce((a, c) => a + c.w, 0) + gapOf(size) * (cols.length - 1);

/** 줄이 n 개인 표의 높이 */
export const tableHeight = (n: number, size: number, title = true) =>
  headOf({ title: title ? "t" : undefined, size }) + n * size * 1.9 + (n - 1) * gapOf(size);

/** r 째 줄 c 째 칸의 가운데 */
export function cellAt(t: Omit<CellTable, "rows" | "key">, r: number, c: number): Point {
  const gap = gapOf(t.size);
  const left = t.x - tableWidth(t.cols, t.size) / 2;
  return {
    x: left + t.cols.slice(0, c).reduce((a, col) => a + col.w + gap, 0) + t.cols[c].w / 2,
    y: t.top + headOf(t) + t.size * 0.95 + r * (t.size * 1.9 + gap),
  };
}

export function drawTables(tables: readonly CellTable[]): ReactElement[] {
  return tables.flatMap((t) => [
    ...(t.title
      ? [
          <Say
            key={`title-${t.key}`}
            x={t.x}
            y={t.top + t.size * 0.6}
            text={t.title}
            size={t.size}
          />,
        ]
      : []),
    ...t.cols.map((col, c) => (
      <Say
        key={`head-${t.key}-${col.id}`}
        x={cellAt(t, 0, c).x}
        y={t.top + headOf(t) - t.size * 0.98}
        text={col.label}
        size={Math.max(t.size * 0.8, t.size > 20 ? 15 : 12)}
        tone={col.key ? "violet" : undefined}
        dim={!col.key}
      />
    )),
    ...t.rows.flatMap((row, r) =>
      row.map((cell, c) => {
        const at = cellAt(t, r, c);
        return (
          <Block
            key={cell.key}
            x={at.x}
            y={at.y}
            w={t.cols[c].w}
            h={t.size * 1.9}
            depth={t.size * 0.2}
            size={t.size}
            mono={false}
            tone={cell.text === undefined ? "ghost" : (cell.tone ?? "idle")}
            lift={cell.lift && cell.text !== undefined}
            dim={cell.dim}
            from={cell.from}
            label={cell.text}
          />
        );
      }),
    ),
  ]);
}
