// 색인 묶음의 장면들이 함께 쓰는 주문 표 (DB-003). 주문은 들어온 차례대로 한 페이지에 세 줄씩 쌓인다.
// 손님 번호는 차례가 없다. 25번 손님은 두 번 주문했다.
export interface Order {
  id: number;
  customer: number;
}

const CUSTOMERS = [18, 7, 34, 25, 3, 40, 12, 30, 9, 21, 25, 36, 28] as const;
export const ORDERS: readonly Order[] = CUSTOMERS.map((customer, i) => ({ id: i + 1, customer }));

export const ROWS_PER_PAGE = 3;

/** 줄이 있는 자리: 몇째 페이지의 몇째 줄 (1부터) */
export interface Place {
  page: number;
  row: number;
}

export const placeOf = (id: number): Place => ({
  page: Math.floor((id - 1) / ROWS_PER_PAGE) + 1,
  row: ((id - 1) % ROWS_PER_PAGE) + 1,
});

export const placeText = (id: number) => `(${placeOf(id).page},${placeOf(id).row})`;

/** 앞에서 count 건까지 들어온 표를 페이지로 나눈 것 */
export function tablePages(count: number): readonly (readonly Order[])[] {
  const pages: Order[][] = [];
  for (const o of ORDERS.slice(0, count)) (pages[placeOf(o.id).page - 1] ??= []).push(o);
  return pages;
}

export const byId = (id: number): Order => ORDERS[id - 1];
