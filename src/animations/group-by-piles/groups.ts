// 묶기의 뜻을 그대로 하는 작은 모형 (DB-002). 이름표가 같은 줄끼리 한 무리에 담고, 무리마다 값 하나를 낸다.
import { ORDERS, type Order } from "@/animations/join-pairs-rows/shop";

/** 이름표에 들어갈 수 있는 값. NULL 은 null */
export type Key = string | number | boolean | null;

export interface Group<T> {
  key: readonly Key[];
  rows: T[];
}

/** 묶을 때는 NULL 끼리도 같은 것으로 본다. 그래서 '같은가' 를 견줄 때와 답이 다르다 */
export const sameKey = (a: readonly Key[], b: readonly Key[]): boolean =>
  a.length === b.length && a.every((x, i) => x === b[i]);

/** 이름표가 처음 나온 차례로 무리를 만든다 */
export function groupBy<T>(rows: readonly T[], keyOf: (row: T) => readonly Key[]): Group<T>[] {
  const out: Group<T>[] = [];
  for (const row of rows) {
    const key = keyOf(row);
    const found = out.find((g) => sameKey(g.key, key));
    if (found) found.rows.push(row);
    else out.push({ key, rows: [row] });
  }
  return out;
}

export const sumPrice = (rows: readonly Order[]): number => rows.reduce((a, o) => a + o.price, 0);

/** 손님 번호가 없는 주문이 하나 더 있을 때 */
export const GUEST: Order = { id: "E", customer: null, price: 2, delivery: false };

export const customerText = (n: Key): string => (n === null ? "NULL" : String(n));
