// 0/1 배낭 (DSA-008). 짐마다 하나씩뿐이고 쪼갤 수 없다. 되짚기와 한 줄 표 장면도 함께 쓴다.

export interface Item {
  name: string;
  weight: number;
  value: number;
}

export const ITEMS: readonly Item[] = [
  { name: "A", weight: 2, value: 8 },
  { name: "B", weight: 3, value: 7 },
  { name: "C", weight: 4, value: 9 },
];
export const LIMIT = 6;

/** 표. r 줄은 앞의 짐 r 개까지만 쓸 때, c 칸은 무게 c 까지 담을 때의 가장 큰 값 */
export function bagTable(items: readonly Item[], limit: number): number[][] {
  const rows = [Array<number>(limit + 1).fill(0)];
  items.forEach((item, i) => {
    const above = rows[i];
    rows.push(
      above.map((skip, room) =>
        room < item.weight ? skip : Math.max(skip, above[room - item.weight] + item.value),
      ),
    );
  });
  return rows;
}

/** 표를 거꾸로 읽어 담은 짐을 찾는다. 걸음마다 어느 칸에 있었고 담았는지 */
export function trace(items: readonly Item[], limit: number) {
  const rows = bagTable(items, limit);
  const steps: { row: number; room: number; took: boolean }[] = [];
  let room = limit;
  for (let row = items.length; row > 0; row--) {
    const took = rows[row][room] !== rows[row - 1][room];
    steps.push({ row, room, took });
    if (took) room -= items[row - 1].weight;
  }
  return {
    steps,
    taken: steps
      .filter((s) => s.took)
      .map((s) => items[s.row - 1].name)
      .reverse(),
  };
}

/** 담는 방법을 모두 늘어놓아 찾은 가장 큰 값 */
export function tryAllBags(items: readonly Item[], limit: number): number {
  let best = 0;
  for (let mask = 0; mask < 1 << items.length; mask++) {
    const packed = items.filter((_, i) => mask & (1 << i));
    const weight = packed.reduce((a, x) => a + x.weight, 0);
    if (weight <= limit)
      best = Math.max(
        best,
        packed.reduce((a, x) => a + x.value, 0),
      );
  }
  return best;
}

/** 1kg 에 값이 큰 짐부터 들어가면 담기 */
export function byRatio(items: readonly Item[], limit: number): Item[] {
  let room = limit;
  return [...items]
    .sort((a, b) => b.value / b.weight - a.value / a.weight)
    .filter((x) => {
      if (x.weight > room) return false;
      room -= x.weight;
      return true;
    });
}
