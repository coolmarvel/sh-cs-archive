// 무리마다 값이 하나여야 한다 (DB-002). 어느 주문 이름을 적을까, 기본 키로 묶으면, 가장 비싼 주문의 줄.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  CUSTOMERS,
  ORDERS,
  join,
  sameCustomer,
  type Customer,
  type Order,
} from "@/animations/join-pairs-rows/shop";
import { groupBy, type Group } from "../group-by-piles/groups";

export type OneValueState =
  | { view: "name"; step: "piles" | "key" | "sum" | "which" | "list" }
  | { view: "primary"; step: "joined" | "same" | "result" | "refused" }
  | { view: "top"; step: "ask" | "price" | "mixed" | "row" };

export interface Line {
  order: Order;
  customer: Customer;
}

export const byCustomer = (): Group<Order>[] => groupBy(ORDERS, (o) => [o.customer]);

/** 주문의 차례로 손님을 이은 세 줄 */
export const LINES: readonly Line[] = join(ORDERS, CUSTOMERS, sameCustomer).map((r) => ({
  order: r.left!,
  customer: r.right!,
}));

/** 무리 안에서 이 열의 값이 몇 가지인가 */
export const kinds = <T>(rows: readonly T[], value: (row: T) => string | number | null): number =>
  new Set(rows.map(value)).size;

export const topPrice = (rows: readonly Order[]): number => Math.max(...rows.map((o) => o.price));
/** 이름도 max 로 따로 고르면 글자 차례로 가장 뒤의 것이 나온다 */
export const lastName = (rows: readonly Order[]): string =>
  rows
    .map((o) => o.id)
    .sort()
    .at(-1)!;
/** 값이 가장 큰 줄 (같은 값이 둘이면 둘 다) */
export const topRows = (rows: readonly Order[]): Order[] =>
  rows.filter((o) => o.price === topPrice(rows));

export function scenarios(locale: Locale): Scenario<OneValueState>[] {
  const ko = locale === "ko";
  const f = (state: OneValueState, caption: string): Frame<OneValueState> => ({ state, caption });
  return [
    {
      label: ko ? "주문 이름도 적으면" : "Asking for the order",
      frames: [
        f(
          { view: "name", step: "piles" },
          ko
            ? "주문을 손님별로 묶었습니다. 무리마다 결과는 한 줄이고, 칸마다 값을 하나씩 적습니다."
            : "The orders are in piles by customer. Each pile gives one row, with one value per column.",
        ),
        f(
          { view: "name", step: "key" },
          ko
            ? "손님 번호는 적을 수 있습니다. 한 무리 안에서는 모두 같기 때문입니다."
            : "The customer number is easy. Within a pile, it is the same for every order.",
        ),
        f(
          { view: "name", step: "sum" },
          ko
            ? "주문 값은 저마다 다르지만 합계로 줄이면 하나입니다. 그것도 적을 수 있습니다."
            : "Prices differ, but adding them up leaves a single value. That can be written too.",
        ),
        f(
          { view: "name", step: "which" },
          ko
            ? "1번 무리에는 A 와 C 가 있어 주문 이름을 못 정합니다. PostgreSQL 은 이런 열을 거절합니다."
            : "What about the order? Pile 1 has both A and C, so there is no one answer. PostgreSQL refuses it.",
        ),
        f(
          { view: "name", step: "list" },
          ko
            ? "이름을 'A, C' 처럼 이어 붙이면 값이 하나가 됩니다. 이제 받아 줍니다."
            : "Put the names together into one text, and there is one value again. That is accepted.",
        ),
      ],
    },
    {
      label: ko ? "기본 키로 묶으면" : "By the primary key",
      frames: [
        f(
          { view: "primary", step: "joined" },
          ko
            ? "손님과 주문을 이은 세 줄입니다. 손님 표의 번호로 묶고 이름도 적으려고 합니다."
            : "Customers joined with orders, three rows. We group by the customer table's number and want the name too.",
        ),
        f(
          { view: "primary", step: "same" },
          ko
            ? "번호는 손님 표의 기본 키입니다. 번호가 같으면 이름도 같을 수밖에 없습니다."
            : "That number is the primary key. If the number is the same, the name has to be as well.",
        ),
        f(
          { view: "primary", step: "result" },
          ko
            ? "그래서 묶은 열이 아닌데도 이름을 적을 수 있습니다. 이름 아래의 합계는 9 와 7 입니다."
            : "So the name can be written, even though we did not group by it. The sums are 9 and 7.",
        ),
        f(
          { view: "primary", step: "refused" },
          ko
            ? "주문 표의 손님 번호로 묶으면 PostgreSQL 은 거절합니다. 그 열은 기본 키가 아닙니다."
            : "Group by the number in the orders, and PostgreSQL refuses. That column is not a primary key.",
        ),
      ],
    },
    {
      label: ko ? "가장 비싼 주문은" : "The priciest order",
      frames: [
        f(
          { view: "top", step: "ask" },
          ko
            ? "손님마다 가장 비싼 주문의 이름과 값을 알고 싶습니다."
            : "For each customer, we want the name and the price of the most expensive order.",
        ),
        f(
          { view: "top", step: "price" },
          ko
            ? "값은 max 로 나옵니다. 1번은 5, 2번은 7, 비회원은 6 입니다."
            : "The price comes from max: 5 for customer 1, 7 for customer 2, 6 for the guest.",
        ),
        f(
          { view: "top", step: "mixed" },
          ko
            ? "이름도 max 로 얻자 1번에서 C 와 5 가 나왔습니다. 그런 주문은 없습니다. C 는 4 입니다."
            : "With max for the name too, pile 1 says C and 5. There is no such order: C costs 4.",
        ),
        f(
          { view: "top", step: "row" },
          ko
            ? "max 는 열마다 따로 고릅니다. 값이 5 인 주문을 다시 찾아야 A 가 나옵니다."
            : "Each max picks on its own. To get A, we have to look up the order that costs 5.",
        ),
      ],
    },
  ];
}

export function describe(s: OneValueState): string {
  const groups = byCustomer();
  const each = (text: (rows: readonly Order[]) => string) =>
    groups.map((g) => `${g.key[0] ?? "NULL"}:${text(g.rows)}`).join(" ");
  if (s.view === "name")
    return `${s.step} | ${
      s.step === "piles"
        ? each((r) => r.map((o) => o.id).join(""))
        : s.step === "key"
          ? each(() => "ok")
          : s.step === "sum"
            ? each((r) => String(r.reduce((a, o) => a + o.price, 0)))
            : each((r) => (s.step === "which" && r.length > 1 ? "?" : r.map((o) => o.id).join("+")))
    }`;
  if (s.view === "primary")
    return `${s.step} | ${LINES.map((l) => `${l.customer.id}${l.order.id}`).join(" ")}`;
  return `${s.step} | ${
    s.step === "ask"
      ? "-"
      : each((r) =>
          s.step === "price"
            ? String(topPrice(r))
            : s.step === "mixed"
              ? `${lastName(r)}${topPrice(r)}`
              : topRows(r)
                  .map((o) => `${o.id}${o.price}`)
                  .join("+"),
        )
  }`;
}
