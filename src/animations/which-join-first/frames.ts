// 어느 표부터 이을까 (DB-011): 답이 같은 두 차례의 중간 결과를 견주고, 작은 묶음의 싼 길을 적어 두며 큰 묶음을 만든다.
// 차례와 묶음의 가짓수는 여기서 셈하고, 줄 수와 비용과 시간은 PostgreSQL 19.0 의 계획과 잰 값이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const ROWS = 1_000_000;
export const RESULT = 49_593;
/** 두 차례로 이을 때 일마다 남는 줄과 걸린 시간 */
export const ROUTES = {
  small: { rows: [5, 4_984, RESULT], ms: 32 },
  big: { rows: [ROWS, ROWS, RESULT], ms: 147 },
} as const;
export type RouteId = keyof typeof ROUTES;

/** 묶음마다 적어 둔 가장 싼 비용 */
export const COST = {
  cities: 2.25,
  customers: 1_736,
  orders: 21_364,
  small: 2_011.94,
  big: 26_975.11,
} as const;
/** 두 묶음에 남은 표 하나를 더했을 때 */
export const WHOLE = { small: 8_149.44, big: 29_713.67 } as const;

const factorial = (n: number): bigint => (n < 2 ? BigInt(1) : BigInt(n) * factorial(n - 1));
/** 표 n 개를 둘씩 잇는 차례. 왼쪽과 오른쪽을 바꾼 것도 따로 센다 */
export const orders = (n: number) => factorial(2 * (n - 1)) / factorial(n - 1);
/** 적어 둘 묶음은 많아야 이만큼이다 */
export const sets = (n: number) => 2 ** n - 1;
/** 짜는 시간(ms). free 는 묶는 수의 상한을 풀었을 때, limited 는 처음 설정(여덟)일 때 */
export const PLANNING = [
  { n: 3, free: 0.04 },
  { n: 5, free: 0.13 },
  { n: 8, free: 0.92 },
  { n: 10, free: 4.5, limited: 0.98 },
  { n: 12, free: 23.4, limited: 1.1 },
] as const;

export interface RouteState {
  kind: "route";
  small: number;
  big: number;
}
export interface SetState {
  kind: "sets";
  at: "one" | "two" | "small" | "big";
}
export interface GrowState {
  kind: "grow";
  /** 차례의 수를 보인 줄, 그 옆 두 칸을 보였나 */
  rows: number;
  sets: boolean;
  time: "none" | "free" | "limited";
}
export type OrderState = RouteState | SetState | GrowState;

export function describe(s: OrderState): string {
  if (s.kind === "route")
    return `small ${ROUTES.small.rows.slice(0, s.small).join(" > ")}, big ${ROUTES.big.rows
      .slice(0, s.big)
      .join(" > ")}`;
  if (s.kind === "sets")
    return {
      one: `cities ${COST.cities}, customers ${COST.customers}, orders ${COST.orders}`,
      two: `cities+customers ${COST.small}, customers+orders ${COST.big}`,
      small: `all three ${WHOLE.small}`,
      big: `all three ${WHOLE.small}, not ${WHOLE.big}`,
    }[s.at];
  return PLANNING.slice(0, s.rows)
    .map((p) => `${p.n}: ${orders(p.n)}${s.sets ? ` in ${sets(p.n)}` : ""}`)
    .concat(s.time === "none" ? [] : [s.time])
    .join(", ");
}

export function scenarios(locale: Locale): Scenario<OrderState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const route = (small: number, big: number, caption: string): Frame<OrderState> => ({
    state: { kind: "route", small, big },
    caption,
  });
  const routes = [
    route(
      1,
      1,
      say(
        "섬 도시 다섯 곳의 주문을 더합니다. 표 셋을 두 번에 나눠 잇는데, 차례가 둘입니다.",
        "We add up the orders of five island cities. It takes two joins, and there are two ways to start.",
      ),
    ),
    route(
      2,
      1,
      say(
        "도시부터 손님과 이으면 4,984명만 남습니다.",
        "Join the cities with the customers first, and only 4,984 customers are left.",
      ),
    ),
    route(
      3,
      1,
      say(
        "그 손님들의 주문만 꺼내면 끝입니다. 49,593줄이고 32ms 가 걸렸습니다.",
        "Fetch only their orders and it is done: 49,593 rows, in 32 ms.",
      ),
    ),
    route(
      3,
      2,
      say(
        "주문부터 손님과 이으면 100만 줄이 하나도 줄지 않고 다음 일로 넘어갑니다.",
        "Join the orders with the customers first, and all 1,000,000 rows go on to the next join.",
      ),
    ),
    route(
      3,
      3,
      say(
        "마지막에 섬만 남깁니다. 답은 같은데 147ms 로 네 배 넘게 걸렸습니다.",
        "Only the last join keeps the islands. Same answer, but 147 ms, over four times as long.",
      ),
    ),
  ];

  const set = (at: SetState["at"], caption: string): Frame<OrderState> => ({
    state: { kind: "sets", at },
    caption,
  });
  const book = [
    set(
      "one",
      say(
        "맨 아래부터 적습니다. 표 하나를 읽는 가장 싼 비용입니다.",
        "Notes start at the bottom, with the cheapest cost of reading each table.",
      ),
    ),
    set(
      "two",
      say(
        "둘씩 묶어 가장 싼 비용을 적습니다. 도시와 주문은 잇는 조건이 없어 건너뜁니다.",
        "Then the cheapest cost of each pair. Cities and orders have no join condition, so skip them.",
      ),
    ),
    set(
      "small",
      say(
        "셋은 적어 둔 묶음에 하나를 더해 만듭니다. 도시와 손님에 주문을 더하면 8,149 입니다.",
        "Three come from a noted pair plus one. Cities and customers, plus orders, cost 8,149.",
      ),
    ),
    set(
      "big",
      say(
        "손님과 주문에 도시를 더하면 29,714 입니다. 싼 쪽만 남기니 도시부터 잇습니다.",
        "Customers and orders, plus cities, cost 29,714. The cheaper one stays: cities go first.",
      ),
    ),
  ];

  const grow = (
    rows: number,
    caption: string,
    more: Partial<Omit<GrowState, "kind" | "rows">> = {},
  ): Frame<OrderState> => ({
    state: { kind: "grow", rows, sets: false, time: "none", ...more },
    caption,
  });
  const all = PLANNING.length;
  const growing = [
    grow(
      1,
      say(
        "표 셋을 잇는 차례는 12가지입니다. 왼쪽과 오른쪽을 바꾼 것도 따로 셉니다.",
        "There are 12 ways to join three tables. Swapping left and right counts as another.",
      ),
    ),
    grow(
      3,
      say(
        "다섯이면 1,680가지이고, 여덟이면 1,700만 가지가 넘습니다.",
        "With five tables it is 1,680, and with eight it is more than 17 million.",
      ),
    ),
    grow(
      all,
      say(
        "열둘이면 28조 가지입니다. 하나씩 셈해서는 고를 수 없습니다.",
        "With twelve it is 28 trillion. Working out every one of them is out of the question.",
      ),
    ),
    grow(
      all,
      say(
        "묶음마다 싼 길만 적어 두면 됩니다. 열두 표라도 묶음은 많아야 4,095개입니다.",
        "It is enough to note the cheap way for each set. Twelve tables have at most 4,095 sets.",
      ),
      { sets: true },
    ),
    grow(
      all,
      say(
        "그래도 표가 늘면 짜는 시간이 빠르게 늡니다. 열두 표에서 23.4ms 였습니다.",
        "Even so, planning time grows fast with more tables. For twelve it was 23.4 ms.",
      ),
      { sets: true, time: "free" },
    ),
    grow(
      all,
      say(
        "그래서 처음 설정은 여덟 개씩만 차례를 바꿔 봅니다. 열두 표를 1.1ms 에 짰습니다.",
        "So by default only eight at a time are reordered. Twelve tables were planned in 1.1 ms.",
      ),
      { sets: true, time: "limited" },
    ),
  ];

  return [
    { label: say("두 가지 차례", "Two ways to start"), frames: routes },
    { label: say("작은 묶음부터 적기", "Notes from the bottom up"), frames: book },
    { label: say("표가 늘면", "With more tables"), frames: growing },
  ];
}
