// 윈도 함수: 줄을 남긴 채 곁의 줄까지 보고 셈한다 (DB-002). GROUP BY 와 견주기, 쌓인 합, 무리마다 맨 위 하나.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { ORDERS, type Order } from "@/animations/join-pairs-rows/shop";
import { groupBy, sumPrice, type Group } from "../group-by-piles/groups";

/** sum(price) OVER (PARTITION BY customer): 손님이 같은 줄을 모두 본다 */
export const sameGroup = (o: Order): Order[] => ORDERS.filter((x) => x.customer === o.customer);
export const besideTotals = (): number[] => ORDERS.map((o) => sumPrice(sameGroup(o)));

/** sum(price) OVER (ORDER BY id): 처음부터 저까지 본다. 주문 이름은 겹치지 않는다 */
export const upTo = (i: number): Order[] => ORDERS.slice(0, i + 1);
export const running = (): number[] => ORDERS.map((_, i) => sumPrice(upTo(i)));

/** row_number() OVER (PARTITION BY customer ORDER BY price DESC) */
export const ranked = (): Group<Order>[] =>
  groupBy(ORDERS, (o) => [o.customer]).map((g) => ({
    key: g.key,
    rows: [...g.rows].sort((a, b) => b.price - a.price),
  }));
export const firsts = (): Order[] => ranked().map((g) => g.rows[0]);

export type WindowState =
  | { view: "beside"; step: "rows" | "group" | "over" | "look" | "all" }
  | { view: "running"; done: number }
  | { view: "top"; step: "rows" | "sorted" | "numbered" | "kept" };

export function scenarios(locale: Locale): Scenario<WindowState>[] {
  const ko = locale === "ko";
  const f = (state: WindowState, caption: string): Frame<WindowState> => ({ state, caption });
  return [
    {
      label: ko ? "GROUP BY 와 견주면" : "Next to GROUP BY",
      frames: [
        f(
          { view: "beside", step: "rows" },
          ko
            ? "주문마다 이름과 값을 보면서, 그 손님의 합계도 곁에 적고 싶습니다."
            : "For each order we want its name and price, with that customer's total written next to it.",
        ),
        f(
          { view: "beside", step: "group" },
          ko
            ? "GROUP BY 는 합계를 내지만 줄이 셋으로 줍니다. 어느 주문인지는 남지 않습니다."
            : "GROUP BY gives the totals, but only three rows are left. The orders themselves are gone.",
        ),
        f(
          { view: "beside", step: "over" },
          ko
            ? "윈도 함수는 줄을 두고 칸을 하나 붙입니다. sum(값) OVER (PARTITION BY 손님) 입니다."
            : "A window function keeps the rows and adds a column: sum(price) OVER (PARTITION BY customer).",
        ),
        f(
          { view: "beside", step: "look" },
          ko
            ? "A 의 칸은 손님이 같은 A 와 C 를 보고 더합니다. 5 + 4 = 9 입니다."
            : "For A, it looks at the rows with the same customer, A and C, and adds: 5 + 4 = 9.",
        ),
        f(
          { view: "beside", step: "all" },
          ko
            ? "나머지도 그렇게 합니다. 줄은 여전히 넷이고 저마다 합계가 붙었습니다."
            : "The others are done the same way. There are still four rows, each with its total.",
        ),
      ],
    },
    {
      label: ko ? "쌓아 가며 더하기" : "A running total",
      frames: [
        f(
          { view: "running", done: 0 },
          ko
            ? "이번에는 처음부터 지금 줄까지의 합입니다. OVER 안에 ORDER BY 주문 이라고 적습니다."
            : "Now the sum from the start up to the current row. We write ORDER BY id inside OVER.",
        ),
        f(
          { view: "running", done: 1 },
          ko
            ? "A 앞에는 줄이 없습니다. 자기 줄만 보고 5 입니다."
            : "Nothing comes before A. It only sees itself: 5.",
        ),
        f(
          { view: "running", done: 2 },
          ko
            ? "B 는 A 와 자기 줄을 봅니다. 5 + 7 = 12 입니다."
            : "B sees A and itself: 5 + 7 = 12.",
        ),
        f(
          { view: "running", done: 3 },
          ko
            ? "C 는 셋을 봅니다. 앞의 합 12 에 4 만 더하면 되니 16 입니다."
            : "C sees three rows. Adding 4 to the 12 we already have gives 16.",
        ),
        f(
          { view: "running", done: 4 },
          ko
            ? "D 는 넷을 모두 봅니다. 22 입니다. 맨 끝 줄의 값은 전체 합계와 같습니다."
            : "D sees all four: 22. The value in the last row is the total of everything.",
        ),
      ],
    },
    {
      label: ko ? "무리마다 맨 위 하나" : "The top of each group",
      frames: [
        f(
          { view: "top", step: "rows" },
          ko
            ? "손님마다 가장 비싼 주문을 통째로 고르려고 합니다. 줄을 묶어 없애면 안 됩니다."
            : "We want each customer's priciest order as a whole row, so the rows must not be folded away.",
        ),
        f(
          { view: "top", step: "sorted" },
          ko
            ? "손님별로 나누고, 그 안에서 값이 큰 차례로 세웁니다. A 가 C 앞에 섭니다."
            : "Split them by customer, and line each part up by price, largest first. A goes before C.",
        ),
        f(
          { view: "top", step: "numbered" },
          ko
            ? "row_number() 가 차례대로 번호를 매깁니다. 손님이 바뀌면 다시 1 부터입니다."
            : "row_number() numbers them in that order, starting again at 1 for every customer.",
        ),
        f(
          { view: "top", step: "kept" },
          ko
            ? "바깥 질의에서 1 인 줄만 남깁니다. A, B, D 가 이름과 값을 지닌 채 나옵니다."
            : "An outer query keeps only the 1s. Out come A, B and D, each with its own name and price.",
        ),
      ],
    },
  ];
}

export function describe(s: WindowState): string {
  if (s.view === "beside") {
    const rows = ORDERS.map((o) => o.id).join(" ");
    const totals = besideTotals();
    if (s.step === "rows") return rows;
    const groups = groupBy(ORDERS, (o) => [o.customer])
      .map((g) => `${g.key[0] ?? "NULL"}=${sumPrice(g.rows)}`)
      .join(" ");
    if (s.step === "group") return `${rows} | GROUP BY ${groups}`;
    if (s.step === "over") return `${rows} | OVER`;
    if (s.step === "look")
      return `${rows} | A sees ${sameGroup(ORDERS[0]).map((o) => o.id)} ${totals[0]}`;
    return ORDERS.map((o, i) => `${o.id}=${totals[i]}`).join(" ");
  }
  if (s.view === "running")
    return ORDERS.map((o, i) => `${o.id}=${i < s.done ? running()[i] : "-"}`).join(" ");
  if (s.step === "rows") return ORDERS.map((o) => o.id).join(" ");
  if (s.step === "kept") return `kept ${firsts().map((o) => o.id)}`;
  return ranked()
    .map(
      (g) =>
        `${g.key[0] ?? "NULL"}[${g.rows.map((o, i) => (s.step === "numbered" ? `${o.id}#${i + 1}` : o.id))}]`,
    )
    .join(" ");
}
