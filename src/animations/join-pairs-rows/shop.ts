// 손님 표와 주문 표 (DB-001). 조인의 뜻을 그대로 하는 작은 모형이다: 모든 짝을 만들고, 조건이 참인 짝만 남긴다.

/** 참, 거짓, 모름. 모름(null)은 NULL 이 낀 비교의 답이다 */
export type Truth = boolean | null;

export interface Customer {
  id: number;
  ko: string;
  en: string;
}

export interface Order {
  id: string;
  /** 비회원 주문은 손님 번호가 없다(NULL) */
  customer: number | null;
  price: number;
  delivery: boolean;
}

export const CUSTOMERS: readonly Customer[] = [
  { id: 1, ko: "민지", en: "Mia" },
  { id: 2, ko: "준호", en: "Jon" },
  { id: 3, ko: "서연", en: "Sue" },
];

export const ORDERS: readonly Order[] = [
  { id: "A", customer: 1, price: 5, delivery: true },
  { id: "B", customer: 2, price: 7, delivery: false },
  { id: "C", customer: 1, price: 4, delivery: false },
  { id: "D", customer: null, price: 6, delivery: true },
];

export const equal = (a: number | null, b: number | null): Truth =>
  a === null || b === null ? null : a === b;

export const and = (a: Truth, b: Truth): Truth =>
  a === false || b === false ? false : a === null || b === null ? null : true;

export const or = (a: Truth, b: Truth): Truth =>
  a === true || b === true ? true : a === null || b === null ? null : false;

export const not = (a: Truth): Truth => (a === null ? null : !a);

/** 주문의 손님 번호가 손님의 번호와 같은가 */
export const sameCustomer = (o: Order, c: Customer): Truth => equal(o.customer, c.id);

export interface Joined<L, R> {
  left: L | null;
  right: R | null;
}

/** 조인을 뜻 그대로: 짝을 모두 만들어 보고 참인 것만 남긴다. 짝이 없던 줄은 keep 에 따라 NULL 을 채워 더한다 */
export function join<L, R>(
  left: readonly L[],
  right: readonly R[],
  on: (l: L, r: R) => Truth,
  keep: "inner" | "left" | "right" | "full" = "inner",
): Joined<L, R>[] {
  const rows: Joined<L, R>[] = [];
  const matched = new Set<R>();
  for (const l of left) {
    const hits = right.filter((r) => on(l, r) === true);
    for (const r of hits) {
      rows.push({ left: l, right: r });
      matched.add(r);
    }
    if (!hits.length && (keep === "left" || keep === "full")) rows.push({ left: l, right: null });
  }
  if (keep === "right" || keep === "full")
    for (const r of right) if (!matched.has(r)) rows.push({ left: null, right: r });
  return rows;
}

export const nameOf = (c: Customer, ko: boolean): string => (ko ? c.ko : c.en);
export const truthWord = (t: Truth, ko: boolean): string =>
  t === null ? (ko ? "모름" : "unknown") : t ? (ko ? "참" : "true") : ko ? "거짓" : "false";
