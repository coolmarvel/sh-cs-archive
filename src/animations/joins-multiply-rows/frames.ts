// 조인하면 합계가 커지는 까닭 (DB-001). 주문만 이을 때, 쿠폰까지 이을 때, 먼저 묶고 이을 때.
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
} from "../join-pairs-rows/shop";

export interface Coupon {
  id: string;
  customer: number;
}

export const COUPONS: readonly Coupon[] = [
  { id: "x", customer: 1 },
  { id: "y", customer: 1 },
  { id: "z", customer: 2 },
];

export interface Line {
  customer: Customer;
  order: Order;
  coupon: Coupon | null;
}

/** 손님과 주문을 잇고, both 면 쿠폰까지 잇는다 */
export function lines(both: boolean): Line[] {
  const first = join(CUSTOMERS, ORDERS, (c, o) => sameCustomer(o, c));
  if (!both) return first.map((r) => ({ customer: r.left!, order: r.right!, coupon: null }));
  return join(first, COUPONS, (r, k) => r.left!.id === k.customer).map((r) => ({
    customer: r.left!.left!,
    order: r.left!.right!,
    coupon: r.right!,
  }));
}

export const sumOf = (rows: readonly Line[], id: number): number =>
  rows.filter((r) => r.customer.id === id).reduce((a, r) => a + r.order.price, 0);

/** 손님마다 한 줄로 묶은 표 */
export const spentBy = (id: number): number =>
  ORDERS.filter((o) => o.customer === id).reduce((a, o) => a + o.price, 0);
export const couponsOf = (id: number): number => COUPONS.filter((k) => k.customer === id).length;

export type MultiplyState =
  | {
      view: "pairs";
      /** 지금 보는 손님 */
      who: 1 | 2;
      both: boolean;
      /** 앞에서부터 이만큼의 줄을 만들었다 */
      made: number;
      summed: boolean;
    }
  | { view: "grouped"; step: "raw" | "orders" | "coupons" | "joined" };

export function scenarios(locale: Locale): Scenario<MultiplyState>[] {
  const ko = locale === "ko";
  const f = (state: MultiplyState, caption: string): Frame<MultiplyState> => ({ state, caption });
  const p = (who: 1 | 2, both: boolean, made: number, summed = false): MultiplyState => ({
    view: "pairs",
    who,
    both,
    made,
    summed,
  });
  const g = (step: "raw" | "orders" | "coupons" | "joined"): MultiplyState => ({
    view: "grouped",
    step,
  });
  return [
    {
      label: ko ? "주문만 이으면" : "Orders only",
      frames: [
        f(
          p(1, false, 0),
          ko
            ? "손님마다 쓴 돈을 더하려고 합니다. 민지의 주문은 값이 5 인 A 와 4 인 C 입니다."
            : "How much has each customer spent? Mia has order A, priced 5, and order C, priced 4.",
        ),
        f(
          p(1, false, 1),
          ko
            ? "민지와 A 가 짝이 되어 한 줄이 생깁니다. 값 5 도 함께 옵니다."
            : "Mia and A make a pair, which gives one row. The price 5 comes with it.",
        ),
        f(
          p(1, false, 2),
          ko
            ? "C 와도 짝이 되어 두 줄입니다. 주문마다 한 줄씩이라 값도 한 번씩만 나옵니다."
            : "C makes a second row. One row for each order, so each price appears just once.",
        ),
        f(
          p(1, false, 2, true),
          ko
            ? "값을 더하면 5 + 4 = 9 입니다. 맞습니다."
            : "The prices add up to 5 + 4 = 9. That is right.",
        ),
      ],
    },
    {
      label: ko ? "쿠폰까지 이으면" : "Coupons as well",
      frames: [
        f(
          p(1, true, 0),
          ko
            ? "쿠폰이 몇 장인지도 보려고 쿠폰 표를 함께 잇습니다. 민지는 x 와 y 두 장입니다."
            : "We also want to see the coupons, so we join that table too. Mia has two, x and y.",
        ),
        f(
          p(1, true, 2),
          ko
            ? "주문 A 는 쿠폰 x 와도, y 와도 짝이 됩니다. 값 5 가 두 줄에 적힙니다."
            : "Order A pairs up with x and with y. Its price of 5 is now in two rows.",
        ),
        f(
          p(1, true, 4),
          ko
            ? "C 도 두 줄입니다. 주문 둘과 쿠폰 둘이 저마다 만나 네 줄이 됐습니다."
            : "So is C. Two orders have met two coupons, each with each, and that makes four rows.",
        ),
        f(
          p(1, true, 4, true),
          ko
            ? "값을 더하면 5 + 5 + 4 + 4 = 18 입니다. 맞는 값의 두 배인데 오류는 나지 않습니다."
            : "The prices add up to 5 + 5 + 4 + 4 = 18. Twice the right sum, and no error at all.",
        ),
        f(
          p(2, true, 1, true),
          ko
            ? "준호는 주문도 쿠폰도 하나라 7 이 맞게 나옵니다. 그래서 더 알아채기 어렵습니다."
            : "With one order and one coupon, Jon gets the right 7. That makes it harder to notice.",
        ),
      ],
    },
    {
      label: ko ? "먼저 묶고 이으면" : "Group first, then join",
      frames: [
        f(
          g("raw"),
          ko
            ? "잇기 전에 표마다 손님별로 한 줄이 되게 묶겠습니다. 번호가 빈 주문 D 는 뺐습니다."
            : "Before joining, we group each table into one row per customer. Order D, with no number, is left out.",
        ),
        f(
          g("orders"),
          ko
            ? "주문은 값을 더해 묶습니다. 1번은 9, 2번은 7 입니다."
            : "The orders are grouped by adding their prices: 9 for customer 1, 7 for customer 2.",
        ),
        f(
          g("coupons"),
          ko
            ? "쿠폰은 장수를 세어 묶습니다. 1번은 두 장, 2번은 한 장입니다."
            : "The coupons are grouped by counting them: two for customer 1, one for customer 2.",
        ),
        f(
          g("joined"),
          ko
            ? "이제 손님마다 한 줄끼리 만나니 줄이 불지 않습니다. 민지 9 와 2장, 준호 7 과 1장입니다."
            : "Now one row meets one row, and nothing multiplies. Mia: 9 and two. Jon: 7 and one.",
        ),
      ],
    },
  ];
}

export function describe(s: MultiplyState): string {
  if (s.view === "grouped") return `grouped ${s.step}`;
  const rows = lines(s.both).filter((r) => r.customer.id === s.who);
  const text = rows
    .slice(0, s.made)
    .map((r) => `${r.order.id}${r.coupon?.id ?? ""}${r.order.price}`);
  return `customer ${s.who} | ${text.join(" ") || "-"}${s.summed ? ` | sum ${sumOf(rows, s.who)}` : ""}`;
}
