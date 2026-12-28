// 질의의 절은 적은 차례로 돌지 않는다 (DB-002). 한 질의를 따라가기, 이름이 생기는 때, LIMIT 은 맨 끝.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { ORDERS, type Order } from "@/animations/join-pairs-rows/shop";

export type Clause = "SELECT" | "FROM" | "WHERE" | "GROUP BY" | "HAVING" | "ORDER BY" | "LIMIT";
/** 적는 차례 */
export const WRITTEN: readonly Clause[] = [
  "SELECT",
  "FROM",
  "WHERE",
  "GROUP BY",
  "HAVING",
  "ORDER BY",
  "LIMIT",
];
/** 일하는 차례 */
export const RUN: readonly Clause[] = [
  "FROM",
  "WHERE",
  "GROUP BY",
  "HAVING",
  "SELECT",
  "ORDER BY",
  "LIMIT",
];

/** 이 레슨에서는 서연(3번)의 주문이 하나 더 있다 */
export const FIVE: readonly Order[] = [
  ...ORDERS,
  { id: "E", customer: 3, price: 10, delivery: true },
];
export const LEAST = 8;
export const TOP = 1;

export interface Total {
  customer: number | null;
  ids: string[];
  sum: number;
}

/** 일하는 차례로 done 개의 절을 마친 뒤의 표. dropped 는 바로 그 절에서 빠진 것 */
export function after(done: number): {
  rows: Order[] | null;
  totals: Total[] | null;
  dropped: string[];
} {
  if (done === 0) return { rows: null, totals: null, dropped: [] };
  const known = FIVE.filter((o) => o.customer !== null);
  if (done === 1) return { rows: [...FIVE], totals: null, dropped: [] };
  if (done === 2)
    return {
      rows: [...FIVE],
      totals: null,
      dropped: FIVE.filter((o) => !known.includes(o)).map((o) => o.id),
    };
  const all: Total[] = [];
  for (const o of known) {
    const t = all.find((x) => x.customer === o.customer);
    if (t) {
      t.ids.push(o.id);
      t.sum += o.price;
    } else all.push({ customer: o.customer, ids: [o.id], sum: o.price });
  }
  if (done === 3) return { rows: null, totals: all, dropped: [] };
  const kept = all.filter((t) => t.sum >= LEAST);
  if (done === 4)
    return {
      rows: null,
      totals: all,
      dropped: all.filter((t) => !kept.includes(t)).map((t) => String(t.customer)),
    };
  if (done === 5) return { rows: null, totals: kept, dropped: [] };
  const sorted = [...kept].sort((a, b) => b.sum - a.sum);
  if (done === 6) return { rows: null, totals: sorted, dropped: [] };
  return { rows: null, totals: sorted, dropped: sorted.slice(TOP).map((t) => String(t.customer)) };
}

export const byPrice = (): Order[] => [...ORDERS].sort((a, b) => b.price - a.price);

export type ClauseState =
  | { view: "follow"; done: number }
  | { view: "name"; step: "list" | "having" | "repeat" | "order" }
  | { view: "limit"; step: "ask" | "sorted" | "cut" | "unsorted" };

export function scenarios(locale: Locale): Scenario<ClauseState>[] {
  const ko = locale === "ko";
  const f = (state: ClauseState, caption: string): Frame<ClauseState> => ({ state, caption });
  const w = (done: number): ClauseState => ({ view: "follow", done });
  return [
    {
      label: ko ? "한 질의를 따라가면" : "Following a query",
      frames: [
        f(
          w(0),
          ko
            ? "합계가 8 이상인 회원 가운데 가장 많이 쓴 한 명을 묻습니다. SELECT 를 맨 앞에 적습니다."
            : "Among members who spent 8 or more, who spent most? We write SELECT first.",
        ),
        f(
          w(1),
          ko
            ? "일은 FROM 부터 합니다. 읽을 표가 있어야 다음을 할 수 있습니다. 다섯 줄입니다."
            : "The work starts with FROM. Without a table there is nothing to work on. Five rows.",
        ),
        f(
          w(2),
          ko
            ? "WHERE 가 줄마다 묻습니다. 손님 번호가 없는 D 가 빠집니다."
            : "WHERE asks each row. D, which has no customer number, is dropped.",
        ),
        f(
          w(3),
          ko
            ? "GROUP BY 가 남은 넷을 손님별로 묶습니다. 한 줄이 한 무리가 되어 이제 합계를 낼 수 있습니다."
            : "GROUP BY puts the remaining four into groups. A row is now a group, so its sum can be worked out.",
        ),
        f(
          w(4),
          ko
            ? "HAVING 이 무리마다 묻습니다. 합계가 7 인 2번이 빠집니다."
            : "HAVING asks each group. Customer 2, with a sum of 7, is dropped.",
        ),
        f(
          w(5),
          ko
            ? "다섯 번째가 되어서야 SELECT 입니다. 내보낼 열을 고르고 합계에 total 이라는 이름을 붙입니다."
            : "SELECT only comes fifth. It picks the columns to show and gives the sum the name total.",
        ),
        f(
          w(6),
          ko
            ? "ORDER BY 가 total 이 큰 차례로 늘어놓습니다. 두 줄의 자리가 바뀌었습니다."
            : "ORDER BY sorts by total, largest first. The two rows change places.",
        ),
        f(
          w(7),
          ko
            ? "LIMIT 이 맨 끝에서 한 줄만 남깁니다. 3번 손님, 합계 10 입니다."
            : "LIMIT comes last and keeps a single row: customer 3, with a total of 10.",
        ),
      ],
    },
    {
      label: ko ? "이름이 생기는 때" : "When a name exists",
      frames: [
        f(
          { view: "name", step: "list" },
          ko
            ? "절을 일하는 차례로 다시 늘어놓았습니다. total 이라는 이름은 SELECT 에서 생깁니다."
            : "Here are the clauses in working order. The name total comes into being at SELECT.",
        ),
        f(
          { view: "name", step: "having" },
          ko
            ? "HAVING total >= 8 은 PostgreSQL 에서 오류입니다. 아직 없는 이름입니다."
            : "In PostgreSQL, HAVING total >= 8 is an error. The name does not exist yet.",
        ),
        f(
          { view: "name", step: "repeat" },
          ko
            ? "이름 대신 셈을 그대로 적으면 됩니다. sum(price) 는 묶은 뒤라 셈할 수 있습니다."
            : "Write the calculation instead of the name. After grouping, sum(price) can be worked out.",
        ),
        f(
          { view: "name", step: "order" },
          ko
            ? "ORDER BY 는 SELECT 다음이라 total 을 그대로 쓸 수 있습니다."
            : "ORDER BY comes after SELECT, so it can simply say total.",
        ),
      ],
    },
    {
      label: ko ? "LIMIT 은 맨 끝" : "LIMIT comes last",
      frames: [
        f(
          { view: "limit", step: "ask" },
          ko
            ? "이번에는 E 를 뺀 주문 넷에서 가장 비싼 둘을 찾습니다. 읽은 차례는 값의 차례가 아닙니다."
            : "Four orders this time, without E. We want the two priciest. They are not read in order of price.",
        ),
        f(
          { view: "limit", step: "sorted" },
          ko
            ? "ORDER BY 가 먼저 값이 큰 차례로 세웁니다."
            : "ORDER BY first lines them up, largest price first.",
        ),
        f(
          { view: "limit", step: "cut" },
          ko
            ? "LIMIT 2 가 앞의 둘만 남깁니다. B 와 D 입니다."
            : "LIMIT 2 keeps the two in front: B and D.",
        ),
        f(
          { view: "limit", step: "unsorted" },
          ko
            ? "ORDER BY 를 빼면 먼저 나온 둘일 뿐입니다. 어느 둘일지는 아무도 약속하지 않습니다."
            : "Leave out ORDER BY, and it is just whichever two come first. Nobody promises which.",
        ),
      ],
    },
  ];
}

export function describe(s: ClauseState): string {
  if (s.view === "follow") {
    const t = after(s.done);
    const rows = t.rows
      ? t.rows.map((o) => o.id).join(" ")
      : t.totals
        ? t.totals.map((x) => `${x.customer}:${x.sum}`).join(" ")
        : "-";
    return `${s.done ? RUN[s.done - 1] : "written"} | ${rows}${t.dropped.length ? ` | out ${t.dropped.join(" ")}` : ""}`;
  }
  if (s.view === "name") return s.step;
  return `${s.step} | ${(s.step === "ask" || s.step === "unsorted" ? [...ORDERS] : byPrice()).map((o) => `${o.id}${o.price}`).join(" ")}`;
}
