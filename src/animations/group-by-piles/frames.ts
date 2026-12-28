// 같은 값끼리 한 무리에 담기 (DB-002). 손님별로 담기, 빈칸끼리는 한 무리, 두 열로 묶기.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { ORDERS } from "@/animations/join-pairs-rows/shop";
import { GUEST, customerText, groupBy, sumPrice } from "./groups";

export type PilesState =
  | { view: "customer"; placed: number; summed: boolean }
  | { view: "guests"; step: "wait" | "compare" | "together" | "result" }
  | { view: "columns"; by: "how" | "both"; placed: boolean; summed: boolean };

export const GUESTS = [ORDERS[3], GUEST];

export const byCustomer = (placed: number) => groupBy(ORDERS.slice(0, placed), (o) => [o.customer]);
export const byHow = () => groupBy(ORDERS, (o) => [o.delivery]);
export const byBoth = () => groupBy(ORDERS, (o) => [o.customer, o.delivery]);

export function scenarios(locale: Locale): Scenario<PilesState>[] {
  const ko = locale === "ko";
  const f = (state: PilesState, caption: string): Frame<PilesState> => ({ state, caption });
  const c = (placed: number, summed = false): PilesState => ({ view: "customer", placed, summed });
  const g = (step: "wait" | "compare" | "together" | "result"): PilesState => ({
    view: "guests",
    step,
  });
  const t = (by: "how" | "both", placed: boolean, summed = false): PilesState => ({
    view: "columns",
    by,
    placed,
    summed,
  });
  return [
    {
      label: ko ? "손님별로 담기" : "By customer",
      frames: [
        f(
          c(0),
          ko
            ? "주문 넷을 손님 번호대로 나눠 담습니다. 아직 무리는 하나도 없습니다."
            : "We sort four orders into piles by customer number. There are no piles yet.",
        ),
        f(
          c(1),
          ko
            ? "A 의 손님은 1번입니다. 1번 무리가 없으니 새로 만들어 담습니다."
            : "Order A is from customer 1. There is no pile for 1 yet, so we start one.",
        ),
        f(
          c(2),
          ko
            ? "B 는 2번입니다. 처음 보는 번호라 무리가 하나 더 생깁니다."
            : "B is from customer 2, a number we have not seen, so that makes another pile.",
        ),
        f(
          c(3),
          ko
            ? "C 는 1번입니다. 이미 있는 무리에 담습니다."
            : "C is from customer 1. That pile exists already, so C goes on it.",
        ),
        f(
          c(4),
          ko
            ? "D 는 손님 번호가 비어 있습니다. 버리지 않고 NULL 이라는 무리에 담습니다."
            : "D has no customer number. It is not thrown away. It goes on a pile called NULL.",
        ),
        f(
          c(4, true),
          ko
            ? "이제 무리마다 합계와 건수를 하나씩 냅니다. 주문 네 줄이 결과 세 줄이 됐습니다."
            : "Now each pile gives one sum and one count. Four orders have become three rows.",
        ),
      ],
    },
    {
      label: ko ? "빈칸끼리는 한 무리" : "Blanks go together",
      frames: [
        f(
          g("wait"),
          ko
            ? "비회원 주문이 D 와 E 둘이라고 합시다. 둘 다 손님 번호가 비어 있습니다."
            : "Say there are two guest orders, D and E. Neither has a customer number.",
        ),
        f(
          g("compare"),
          ko
            ? "두 번호가 같은지 물으면 답은 모름입니다. 조인이라면 짝이 되지 않습니다."
            : "Are the two numbers equal? The answer is unknown. In a join, they would not match.",
        ),
        f(
          g("together"),
          ko
            ? "묶을 때는 다릅니다. 빈칸은 모두 같은 것으로 보고 한 무리에 담습니다."
            : "Grouping is different. Blanks count as the same, so both go on one pile.",
        ),
        f(
          g("result"),
          ko
            ? "결과는 두 건에 합계 8, 한 줄입니다. 두 손님이 같은 사람이라는 뜻은 아닙니다."
            : "That gives one row: two orders, a sum of 8. It does not mean both came from the same person.",
        ),
      ],
    },
    {
      label: ko ? "두 열로 묶으면" : "By two columns",
      frames: [
        f(
          t("how", true, true),
          ko
            ? "받는 방법으로 묶으면 배달과 포장, 두 무리입니다. 둘 다 두 건에 합계 11 입니다."
            : "Grouped by how it is handed over: delivery and pickup. Each pile has two orders and a sum of 11.",
        ),
        f(
          t("both", false),
          ko
            ? "무리를 풀고 손님 번호까지 함께 묶습니다. 이제 두 값이 모두 같아야 한 무리입니다."
            : "We undo the piles and group by the customer number as well. Now both values have to be the same.",
        ),
        f(
          t("both", true),
          ko
            ? "A 와 C 는 둘 다 1번이지만 배달과 포장으로 갈렸습니다. 무리는 넷이 됩니다."
            : "A and C are both from customer 1, but one is a delivery and one a pickup. Four piles.",
        ),
        f(
          t("both", true, true),
          ko
            ? "무리마다 한 건이라 더할 것이 없습니다. 열을 더하면 무리는 그대로이거나 더 잘게 나뉩니다."
            : "Each pile has one order, so nothing is added up. With more columns, piles stay the same or split.",
        ),
      ],
    },
  ];
}

export function describe(s: PilesState): string {
  const show = (groups: ReturnType<typeof byCustomer>, summed: boolean) =>
    groups
      .map(
        (g) =>
          `${g.key.map((k) => (typeof k === "boolean" ? (k ? "delivery" : "pickup") : customerText(k))).join("+")}:${g.rows.map((o) => o.id).join("")}${summed ? `=${sumPrice(g.rows)}` : ""}`,
      )
      .join(" ") || "-";
  if (s.view === "customer") return show(byCustomer(s.placed), s.summed);
  if (s.view === "guests")
    return `${s.step} | ${show(
      s.step === "together" || s.step === "result" ? groupBy(GUESTS, (o) => [o.customer]) : [],
      s.step === "result",
    )}`;
  return `by ${s.by} | ${show(s.placed ? (s.by === "how" ? byHow() : byBoth()) : [], s.summed)}`;
}
