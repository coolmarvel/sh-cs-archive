// 한 줄로 배낭 풀기 (DSA-008). 어느 쪽부터 고치느냐에 따라 푸는 문제가 달라진다.
import type { Item } from "../knapsack-01/bag";

export interface Fix {
  item: number;
  room: number;
  /** 넣는 쪽에서 본 칸 */
  read: number;
  /** 그 칸을 이번 짐으로 벌써 고쳤나 */
  readIsNew: boolean;
  /** 고친 뒤의 줄 */
  line: number[];
}

/** 한 줄을 짐마다 훑어 고친다. back 이면 뒤에서부터 */
export function sweep(items: readonly Item[], limit: number, back: boolean): Fix[] {
  const line = Array<number>(limit + 1).fill(0);
  const fixes: Fix[] = [];
  items.forEach((x, item) => {
    const rooms = Array.from({ length: limit + 1 - x.weight }, (_, i) => x.weight + i);
    if (back) rooms.reverse();
    for (const room of rooms) {
      const read = room - x.weight;
      line[room] = Math.max(line[room], line[read] + x.value);
      fixes.push({ item, room, read, readIsNew: !back && read >= x.weight, line: [...line] });
    }
  });
  return fixes;
}

/** 짐 하나를 다 훑은 뒤의 줄 */
export const lineAfter = (fixes: readonly Fix[], item: number) =>
  fixes.filter((x) => x.item === item).slice(-1)[0].line;
