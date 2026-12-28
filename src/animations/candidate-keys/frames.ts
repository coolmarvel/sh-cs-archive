// 열 몇 개에서 시작해 규칙(함수적 종속)만으로 어디까지 알 수 있는지 따라간다 (DB-009). 모두 알게 되면 슈퍼키다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Col = "no" | "item" | "qty" | "who" | "city" | "id" | "email" | "name";
export interface Rule {
  from: Col[];
  to: Col[];
}
export interface Table {
  cols: Col[];
  rules: Rule[];
}

/** 주문 하나에 상품이 여럿인 장부 */
export const ORDER_LINES: Table = {
  cols: ["no", "item", "qty", "who", "city"],
  rules: [
    { from: ["no"], to: ["who"] },
    { from: ["who"], to: ["city"] },
    { from: ["no", "item"], to: ["qty"] },
  ],
};
export const CUSTOMERS: Table = {
  cols: ["id", "email", "name"],
  rules: [
    { from: ["id"], to: ["email", "name"] },
    { from: ["email"], to: ["id"] },
  ],
};

/** 아는 열에 규칙을 되풀이해 써서 알 수 있는 열을 모두 모은다 */
export function reach(table: Table, start: readonly Col[]): Set<Col> {
  const known = new Set(start);
  for (let before = -1; before !== known.size;) {
    before = known.size;
    for (const r of table.rules)
      if (r.from.every((c) => known.has(c))) for (const c of r.to) known.add(c);
  }
  return known;
}
export const isSuperkey = (t: Table, cols: readonly Col[]) => reach(t, cols).size === t.cols.length;
/** 하나라도 빼면 모자란가 */
export const isCandidate = (t: Table, cols: readonly Col[]) =>
  isSuperkey(t, cols) &&
  cols.every(
    (c) =>
      !isSuperkey(
        t,
        cols.filter((x) => x !== c),
      ),
  );

export interface KeyState {
  table: "lines" | "customers";
  /** 처음부터 안다고 한 열 */
  start: Col[];
  known: Col[];
  /** 방금 쓴 규칙과 쓸 수 없는 규칙 (rules 의 자리) */
  used: number[];
  blocked: number[];
  /** 방금 알게 된 열 */
  fresh: Col[];
  verdict: "superkey" | "short" | "candidate" | "extra" | "chosen" | null;
}

export const tableOf = (s: KeyState): Table => (s.table === "lines" ? ORDER_LINES : CUSTOMERS);

export function scenarios(locale: Locale): Scenario<KeyState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: KeyState[], captions: string[]): Scenario<KeyState> => ({
    label,
    frames: captions.map((caption, i): Frame<KeyState> => ({ state: states[i], caption })),
  });
  const at = (
    table: KeyState["table"],
    start: Col[],
    known: Col[],
    more: Partial<KeyState> = {},
  ): KeyState => ({
    table,
    start,
    known,
    used: [],
    blocked: [],
    fresh: [],
    verdict: null,
    ...more,
  });

  const one: KeyState[] = [
    at("lines", ["no"], ["no"]),
    at("lines", ["no"], ["no", "who"], { used: [0], fresh: ["who"] }),
    at("lines", ["no"], ["no", "who", "city"], { used: [1], fresh: ["city"] }),
    at("lines", ["no"], ["no", "who", "city"], { blocked: [2] }),
    at("lines", ["no"], ["no", "who", "city"], { verdict: "short" }),
  ];
  const all = ORDER_LINES.cols;
  const two: KeyState[] = [
    at("lines", ["no", "item"], ["no", "item"]),
    at("lines", ["no", "item"], ["no", "item", "who", "city"], {
      used: [0, 1],
      fresh: ["who", "city"],
    }),
    at("lines", ["no", "item"], all, { used: [2], fresh: ["qty"] }),
    at("lines", ["no", "item"], all, { verdict: "superkey" }),
    at("lines", ["item"], ["item"], { blocked: [0, 1, 2], verdict: "short" }),
    at("lines", ["no", "item"], all, { verdict: "candidate" }),
  ];
  const each = CUSTOMERS.cols;
  const both: KeyState[] = [
    at("customers", [], []),
    at("customers", ["id"], each, { used: [0], fresh: ["email", "name"] }),
    at("customers", ["email"], ["email", "id"], { used: [1], fresh: ["id"] }),
    at("customers", ["email"], each, { used: [0], fresh: ["name"] }),
    at("customers", ["id", "name"], each, { used: [0], fresh: ["email"], verdict: "extra" }),
    at("customers", ["id"], each, { verdict: "chosen" }),
  ];

  return [
    make(ko ? "주문만 알면" : "Order alone", one, [
      ko
        ? "주문 번호 하나만 압니다. 규칙 셋으로 다른 열을 어디까지 알 수 있을까요?"
        : "We know the order number and nothing else. How far do the three rules take us?",
      ko
        ? "주문마다 손님은 한 명입니다. 손님을 알게 됩니다."
        : "Each order has one customer. So we know the customer.",
      ko
        ? "손님마다 사는 도시는 하나입니다. 도시도 알게 됩니다."
        : "Each customer lives in one city. So we know the city too.",
      ko
        ? "개수는 상품까지 알아야 정해집니다. 더 쓸 수 있는 규칙이 없습니다."
        : "The quantity also needs the item. No other rule can be used.",
      ko
        ? "상품과 개수를 모릅니다. 주문 번호만으로는 줄 하나를 집어낼 수 없습니다."
        : "Item and quantity stay unknown. The order number alone does not pick out one row.",
    ]),
    make(ko ? "상품까지 알면" : "Order and item", two, [
      ko
        ? "이번에는 주문 번호와 상품을 압니다."
        : "This time we know the order number and the item.",
      ko
        ? "앞에서처럼 주문에서 손님을 알고, 손님에서 도시를 압니다."
        : "As before, the order gives the customer, and the customer gives the city.",
      ko
        ? "이제 개수의 규칙도 쓸 수 있습니다. 개수를 알게 됩니다."
        : "Now the rule for the quantity works as well. We know the quantity.",
      ko
        ? "모든 열을 알았으니 줄 하나가 정해집니다. 이런 열 묶음이 슈퍼키입니다."
        : "Every column is known, so one row is identified. A set of columns like this is a superkey.",
      ko
        ? "주문을 빼 봅니다. 상품만으로는 쓸 수 있는 규칙이 하나도 없습니다."
        : "Let us drop the order. With the item alone, not a single rule can be used.",
      ko
        ? "주문만으로도 모자랐습니다. 어느 쪽도 뺄 수 없는 이 둘이 후보 키입니다."
        : "The order alone fell short too. Neither can be dropped, so the two are a candidate key.",
    ]),
    make(ko ? "후보가 둘이면" : "Two candidates", both, [
      ko
        ? "손님 표에는 규칙이 둘입니다. 이메일도 사람마다 다릅니다."
        : "The customer table has two rules. No two customers share an email address.",
      ko
        ? "번호에서 시작하면 한 번에 모두 압니다. 번호는 후보 키입니다."
        : "Start from the number and we know everything at once. The number is a candidate key.",
      ko
        ? "이메일에서 시작하면 먼저 번호를 압니다."
        : "Start from the email, and first we know the number.",
      ko
        ? "번호를 아니 이름도 압니다. 이메일도 후보 키입니다."
        : "With the number, we know the name too. The email is a candidate key as well.",
      ko
        ? "번호와 이름을 함께 써도 다 알지만, 이름은 군더더기라 후보 키가 아닙니다."
        : "Number and name also give everything, but the name is not needed. This is not a candidate key.",
      ko
        ? "후보 가운데 번호를 기본 키로 골랐습니다. 이메일이 겹치는 것은 따로 막습니다."
        : "Of the candidates, the number is chosen as primary key. Repeated emails are barred separately.",
    ]),
  ];
}

const NAME: Record<Col, string> = {
  no: "주문",
  item: "상품",
  qty: "개수",
  who: "손님",
  city: "도시",
  id: "번호",
  email: "이메일",
  name: "이름",
};
const names = (cols: readonly Col[]) => cols.map((c) => NAME[c]).join(", ");

export function describe(s: KeyState): string {
  const t = tableOf(s);
  const left = t.cols.filter((c) => !s.known.includes(c));
  const rule = (i: number) => `${names(t.rules[i].from)} -> ${names(t.rules[i].to)}`;
  return [
    `아는 열 ${names(s.known) || "없음"}`,
    `모르는 열 ${names(left) || "없음"}`,
    s.used.length ? `쓴 규칙 ${s.used.map(rule).join(", ")}` : null,
    s.blocked.length ? `쓸 수 없는 규칙 ${s.blocked.map(rule).join(", ")}` : null,
    s.verdict === null
      ? null
      : {
          superkey: "슈퍼키",
          short: "모자람",
          candidate: "후보 키",
          extra: "군더더기가 있음",
          chosen: "기본 키로 고름",
        }[s.verdict],
  ]
    .filter(Boolean)
    .join(" / ");
}
