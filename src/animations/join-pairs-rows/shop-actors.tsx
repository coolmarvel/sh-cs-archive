"use client";

// 표를 나란히 놓고 줄끼리 잇는 그림 (DB-001). 조인 묶음의 장면들이 함께 쓴다.
import { Board, Wire } from "@/components/stage";
import type { BoardRow, StageView, Tone } from "@/components/stage";

/** 표 하나. 자리는 가운데 x 와 맨 위 top 으로 정한다 */
export interface Table {
  key: string;
  title: string;
  x: number;
  top: number;
  cols: readonly { label: string; w: number }[];
  rows: readonly BoardRow[];
  slots?: number;
  size: number;
}

/** Board 와 같은 셈으로 표의 높이와 줄의 자리를 낸다 */
export function tableBox(t: Pick<Table, "x" | "top" | "cols" | "rows" | "slots" | "size">) {
  const n = Math.max(t.slots ?? 0, t.rows.length, 1);
  const rowH = t.size * 1.9;
  const gap = t.size * 0.5;
  const head = t.size * 1.7 + t.size * 1.75;
  const h = head + n * rowH + (n - 1) * gap;
  const w = t.cols.reduce((a, c) => a + c.w, 0);
  return {
    w,
    h,
    y: t.top + h / 2,
    rowY: (i: number) => t.top + head + rowH / 2 + i * (rowH + gap),
    left: t.x - w / 2,
    right: t.x + w / 2,
    bottom: t.top + h,
  };
}

export const rowsHeight = (n: number, size: number) =>
  size * 3.45 + n * size * 1.9 + (n - 1) * size * 0.5;

export function drawTable(t: Table) {
  return (
    <Board
      key={t.key}
      x={t.x}
      y={tableBox(t).y}
      title={t.title}
      cols={t.cols}
      rows={t.rows}
      slots={t.slots}
      size={t.size}
      mono={false}
    />
  );
}

/** 왼쪽 표의 i 째 줄에서 오른쪽 표의 j 째 줄로 가는 선 */
export function link(
  v: StageView,
  key: string,
  a: Table,
  i: number,
  b: Table,
  j: number,
  tone: Tone,
  after = 0,
) {
  const from = tableBox(a);
  const to = tableBox(b);
  return (
    <Wire
      key={key}
      from={{ x: from.right + v.pick(12, 10), y: from.rowY(i) }}
      to={{ x: to.left - v.pick(6, 4), y: to.rowY(j) }}
      tone={tone}
      active
      arrow
      after={after}
    />
  );
}
