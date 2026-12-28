"use client";

// 표 하나를 여러 표로 나누는 그림 (DB-009). 같은 칸은 어느 표에 있든 key 가 같아 표 사이를 옮겨 간다.
import type { ReactElement } from "react";
import { Block, spread } from "@/components/stage";
import type { Point, StageView, Tone } from "@/components/stage";
import {
  cellAt,
  tableHeight,
  tableWidth,
  type Cell,
  type CellTable,
} from "@/animations/update-anomalies/cell-table";
import { say } from "@/animations/update-anomalies/ledger";
import { LINES, cellKey, type Col, type Line, type Part, type PartName } from "./lines";

export type Shape = Omit<CellTable, "rows">;
export type Look = Pick<Cell, "tone" | "lift" | "dim">;

/** 한국어, 영어, 넓은 화면의 폭, 좁은 화면의 폭 */
const HEAD: Record<Col, [string, string, number, number]> = {
  id: ["번호", "number", 90, 48],
  no: ["주문", "order", 84, 48],
  item: ["상품", "item", 104, 54],
  qty: ["개수", "quantity", 96, 56],
  who: ["손님", "customer", 118, 64],
  city: ["도시", "city", 112, 58],
};
const TITLE: Record<PartName, [string, string]> = {
  sheet: ["주문 장부", "order sheet"],
  items: ["주문 상품 표", "order items"],
  orders: ["주문 표", "orders"],
  people: ["손님 표", "customers"],
};
export const nameOf = (c: Col, ko: boolean) => HEAD[c][ko ? 0 : 1];

const text = (r: Line, c: Col, ko: boolean) => {
  const value = r[c];
  return typeof value === "number" ? String(value) : say(value, ko);
};

/**
 * 표들의 자리와 높이. 한 줄에 다 들어가면 나란히, 아니면 첫 표를 위에 나머지를 아래에 놓는다.
 * slots 는 표마다 잡아 둘 줄 수라, 줄이 늘어도 다른 것이 움직이지 않는다.
 */
export function arrange(
  v: StageView,
  ko: boolean,
  parts: readonly Part[],
  size: number,
  slots: readonly number[],
): { height: number; at: (top: number) => Shape[] } {
  const shapes = parts.map((p) => ({
    key: p.name,
    title: p.title ? say(p.title, ko) : TITLE[p.name][ko ? 0 : 1],
    size,
    cols: p.cols.map((c) => ({
      id: c,
      label: nameOf(c, ko),
      w: v.pick(HEAD[c][2], HEAD[c][3]),
      key: p.keys.includes(c),
    })),
  }));
  const gap = v.pick(62, 40);
  const width = (list: typeof shapes) =>
    list.reduce((a, s) => a + tableWidth(s.cols, size), 0) + gap * (list.length - 1);
  const line = (list: typeof shapes, top: number): Shape[] => {
    let x = v.cx - width(list) / 2;
    return list.map((s) => {
      const w = tableWidth(s.cols, size);
      const at = { ...s, x: x + w / 2, top };
      x += w + gap;
      return at;
    });
  };
  if (width(shapes) <= v.w - v.pick(80, 30))
    return { height: tableHeight(Math.max(...slots), size), at: (top) => line(shapes, top) };
  const first = tableHeight(slots[0], size);
  return {
    height: first + 18 + tableHeight(Math.max(...slots.slice(1)), size),
    at: (top) => [...line(shapes.slice(0, 1), top), ...line(shapes.slice(1), top + first + 18)],
  };
}

/** 칸마다의 자리 */
export function whereIs(shapes: readonly Shape[], parts: readonly Part[]): Map<string, Point> {
  return new Map(
    parts.flatMap((p, i) =>
      p.rows.flatMap((r, y) =>
        p.cols.map((c, x) => [cellKey(p.name, c, r.id), cellAt(shapes[i], y, x)] as const),
      ),
    ),
  );
}

/** 값을 채운 표. before 는 앞 단계에서 칸이 있던 자리로, 새로 생기는 칸이 거기서 나온다 */
export function fillParts(
  ko: boolean,
  shapes: readonly Shape[],
  parts: readonly Part[],
  look: (key: string) => Look,
  before?: Map<string, Point>,
): CellTable[] {
  // 처음 장부에 없던 줄은 어디서 옮겨 온 것이 아니라서 출발 자리가 없다
  const origin = (c: Col, r: Line) =>
    LINES.some((x) => x.id === r.id)
      ? (before?.get(`${c}-${r.id}`) ?? before?.get(`${c}-${LINES.find((x) => x[c] === r[c])?.id}`))
      : undefined;
  return shapes.map((s, i) => ({
    ...s,
    rows: parts[i].rows.map((r) =>
      parts[i].cols.map((c) => {
        const key = cellKey(parts[i].name, c, r.id);
        return { key, text: text(r, c, ko), from: before && origin(c, r), ...look(key) };
      }),
    ),
  }));
}

export interface RuleBox {
  key: string;
  text: string;
  tone: Tone;
}
/** 규칙 상자를 가로로 나란히 */
export function drawRules(
  v: StageView,
  rules: readonly RuleBox[],
  y: number,
  w: number,
): ReactElement[] {
  return rules.map((r, i) => (
    <Block
      key={r.key}
      x={spread(v.cx, rules.length, w + v.pick(28, 12), i)}
      y={y}
      w={w}
      h={v.pick(48, 34)}
      depth={v.pick(8, 6)}
      mono={false}
      size={v.pick(20, 13)}
      tone={r.tone}
      lift={r.tone === "active"}
      label={r.text}
    />
  ));
}
