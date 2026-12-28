// 배낭 표 그리기 (DSA-008). 줄이 짐, 열이 담을 수 있는 무게다. 되짚기 장면도 함께 쓴다.
import type { StageView } from "@/components/stage";
import {
  tableActors,
  tablePlace,
  type CellLook,
  type TableLook,
} from "../bottom-up-table/table-actors";
import { ITEMS, LIMIT, bagTable } from "./bag";

export const VALUES = bagTable(ITEMS, LIMIT);

/** 표의 자리와 크기. y 는 칸들의 가운데 */
export function bagLook(v: StageView, y: number): Omit<TableLook, "cell"> {
  return {
    // 왼쪽 줄 이름의 자리만큼 오른쪽으로
    x: v.cx + v.pick(52, 21),
    y,
    rows: ITEMS.length + 1,
    cols: LIMIT + 1,
    dx: v.pick(98, 47),
    dy: v.pick(72, 60),
    w: v.pick(86, 41),
    h: v.pick(60, 48),
  };
}

export const bagPlace = (v: StageView, y: number) => tablePlace(bagLook(v, y));

export function bagActors(
  v: StageView,
  y: number,
  ko: boolean,
  cell: (r: number, c: number) => CellLook,
  headTone?: TableLook["headTone"],
) {
  return tableActors(v, {
    ...bagLook(v, y),
    size: v.pick(24, 17),
    cell,
    headTone,
    colHead: (c) => (v.narrow ? String(c) : `${c}kg`),
    rowHead: (r) => {
      if (r === 0) return ko ? "없음" : "none";
      const item = ITEMS[r - 1];
      return v.narrow
        ? item.name
        : ko
          ? `${item.name} ${item.weight}kg, ${item.value}`
          : `${item.name} ${item.weight}kg, ${item.value}`;
    },
  });
}
