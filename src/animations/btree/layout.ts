// B+트리 장면의 배치 값(viewBox 단위). 리프를 맨 아래 한 줄에 왼쪽부터 놓고, 안쪽 노드는 자식들 가운데 위에 둔다.
// 리프 줄 높이는 시나리오 안에서 고정이라 뿌리가 쪼개져 높이가 자라도 아래 노드는 제자리이고 새 뿌리만 위에 생긴다.
// 시나리오에서 가장 높은 트리가 질의 줄과 아래 두 줄 사이 가운데에 오도록 리프 줄 높이를 정한다(leafYFor).
import { CAPACITY, levels, type BtTree } from "./frames";

export const VIEW_W = 400;
export const VIEW_H = 268;
/** 키 칸 하나 */
export const K_W = 21;
export const K_H = 24;
/** 리프 사이 (리프 연결 화살표 자리) */
export const LEAF_GAP = 15;
export const LEVEL_GAP = 58;
export const QUERY_Y = 20;
export const INFO_Y = 228;
export const RESULT_Y = 252;
export const LABEL_X = 12;

/** 시나리오의 최대 높이로 리프 줄 y: 질의 글자 아래(QUERY_Y + 8)와 정보 글자 위(INFO_Y - 14) 사이 가운데 */
export function leafYFor(maxHeight: number): number {
  const mid = (QUERY_Y + 8 + INFO_Y - 14) / 2;
  return Math.round(mid + ((maxHeight - 1) * LEVEL_GAP - K_H) / 2);
}

export interface Box {
  x: number;
  y: number;
  w: number;
  slots: number;
}

/** 칸 수: 평소 3칸, 넘친 순간에는 키 수만큼 */
export const slotsOf = (t: BtTree, id: number) => Math.max(CAPACITY, t.nodes[id].keys.length);

export function layoutTree(t: BtTree, leafY: number): Map<number, Box> {
  const lv = levels(t);
  const h = lv.length;
  const pos = new Map<number, Box>();
  const leaves = lv[h - 1];
  const total =
    leaves.reduce((w, id) => w + slotsOf(t, id) * K_W, 0) + (leaves.length - 1) * LEAF_GAP;
  let x = (VIEW_W - total) / 2;
  for (const id of leaves) {
    const slots = slotsOf(t, id);
    pos.set(id, { x, y: leafY, w: slots * K_W, slots });
    x += slots * K_W + LEAF_GAP;
  }
  for (let d = h - 2; d >= 0; d--) {
    for (const id of lv[d]) {
      const kids = t.nodes[id].children.map((c) => pos.get(c)!);
      const slots = slotsOf(t, id);
      const last = kids[kids.length - 1];
      const cx = (kids[0].x + last.x + last.w) / 2;
      pos.set(id, {
        x: cx - (slots * K_W) / 2,
        y: leafY - (h - 1 - d) * LEVEL_GAP,
        w: slots * K_W,
        slots,
      });
    }
  }
  return pos;
}
