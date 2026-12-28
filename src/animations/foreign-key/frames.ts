// 다른 표의 줄을 가리키는 번호를 데이터베이스가 지키는 방법 (DB-009)
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { JON, MIA, type Word } from "@/animations/update-anomalies/ledger";

export interface Customer {
  id: number;
  who: Word;
}
export interface Order {
  no: number;
  /** 가리키는 손님 번호. null 이면 빈칸 */
  to: number | null;
}
export const CUSTOMERS: readonly Customer[] = [
  { id: 1, who: MIA },
  { id: 2, who: JON },
];
const ORDERS: readonly Order[] = [
  { no: 1, to: 1 },
  { no: 2, to: 2 },
  { no: 3, to: 1 },
];
/** 가리키는 줄이 없는 주문 */
export const orphans = (orders: readonly Order[], customers: readonly Customer[]) =>
  orders.filter((o) => o.to !== null && !customers.some((c) => c.id === o.to)).map((o) => o.no);

/** 주문 100만 줄에서 주문 없는 손님 50명을 한꺼번에 지울 때 한 명에 걸린 시간 (밀리초). 색인이 없을 때와 있을 때 */
export const MS = { scan: 47, index: 0.05 };
/** 그림에 그리는 주문의 칸 수. 100만 줄을 대신한다 */
export const CELLS = 40;

export interface LinkState {
  kind: "tables";
  customers: readonly Customer[];
  orders: readonly Order[];
  /** 지워진 줄. 자리만 점선으로 남긴다 */
  goneCustomers: readonly number[];
  goneOrders: readonly number[];
  /** 거절된 일: 손님 줄을 지우기, 주문 줄을 넣기 */
  refused: { customer?: number; order?: number } | null;
  /** 방금 고치거나 비운 주문 */
  changed: readonly number[];
  /** 눈여겨볼 손님 */
  look: number | null;
  rule: "none" | "refused" | "plain" | "cascade" | "null";
}
export interface SearchState {
  kind: "search";
  /** 읽은 칸 수 */
  read: number;
  index: boolean;
  /** 색인을 찾아봤나 */
  asked: boolean;
  /** 보여 줄 시간 */
  times: readonly ("scan" | "index")[];
}
export type ForeignKeyState = LinkState | SearchState;

export function scenarios(locale: Locale): Scenario<ForeignKeyState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: ForeignKeyState[],
    captions: string[],
  ): Scenario<ForeignKeyState> => ({
    label,
    frames: captions.map((caption, i): Frame<ForeignKeyState> => ({ state: states[i], caption })),
  });
  const base: LinkState = {
    kind: "tables",
    customers: CUSTOMERS,
    orders: ORDERS,
    goneCustomers: [],
    goneOrders: [],
    refused: null,
    changed: [],
    look: null,
    rule: "none",
  };
  const stray: readonly Order[] = [...ORDERS, { no: 4, to: 9 }];
  const fixed: readonly Order[] = [...ORDERS, { no: 4, to: 2 }];
  const wrong: LinkState[] = [
    base,
    { ...base, orders: stray, changed: [4] },
    { ...base, orders: stray, rule: "refused" },
    { ...base, orders: fixed, changed: [4], rule: "plain" },
    { ...base, orders: [...fixed, { no: 5, to: 9 }], refused: { order: 5 }, rule: "plain" },
  ];

  const start: LinkState = { ...base, look: 1, rule: "plain" };
  const mine = ORDERS.filter((o) => o.to === 1).map((o) => o.no);
  const gone: LinkState[] = [
    start,
    { ...start, refused: { customer: 1 } },
    { ...start, look: null, goneCustomers: [1], goneOrders: mine, rule: "cascade" },
    { ...start, rule: "null" },
    {
      ...start,
      look: null,
      goneCustomers: [1],
      orders: ORDERS.map((o) => (o.to === 1 ? { ...o, to: null } : o)),
      changed: mine,
      rule: "null",
    },
  ];

  const none: SearchState = { kind: "search", read: 0, index: false, asked: false, times: [] };
  const search: SearchState[] = [
    none,
    { ...none, read: CELLS },
    { ...none, read: CELLS, times: ["scan"] },
    { ...none, index: true, asked: true, times: ["scan"] },
    { ...none, index: true, asked: true, times: ["scan", "index"] },
  ];

  return [
    make(ko ? "없는 번호를 적으면" : "A number that is not there", wrong, [
      ko
        ? "주문 표의 손님 번호는 손님 표의 줄 하나를 가리킵니다."
        : "The customer number in an order points to one row of the customer table.",
      ko
        ? "지키는 이가 없으면 없는 번호도 들어갑니다. 9번 손님은 없습니다."
        : "If nothing guards it, a wrong number goes in as well. There is no customer 9.",
      ko
        ? "이제 와서 외래 키를 걸려고 하면 거절됩니다. 어긋난 줄이 있기 때문입니다."
        : "Adding a foreign key now is refused, because one row does not fit.",
      ko
        ? "4번 주문의 손님을 2번으로 바로잡습니다. 그러면 외래 키가 걸립니다."
        : "We correct order 4 to customer 2. Now the foreign key can be added.",
      ko
        ? "이제 없는 번호를 넣으면 데이터베이스가 거절합니다."
        : "From now on, the database refuses a number that is not there.",
    ]),
    make(ko ? "가리키던 줄을 지우면" : "Deleting the row it points to", gone, [
      ko
        ? "1번 손님을 지우려고 합니다. 주문 둘이 이 줄을 가리키고 있습니다."
        : "We want to delete customer 1. Two orders point to this row.",
      ko
        ? "따로 정하지 않았다면 거절됩니다. 주문 둘이 갈 곳을 잃기 때문입니다."
        : "Unless we say otherwise, this is refused. Two orders would be left pointing at nothing.",
      ko
        ? "함께 지우기로 정해 두었다면, 그 주문 둘도 같이 지워집니다."
        : "If the key was declared to delete them too, the two orders go as well.",
      ko
        ? "처음으로 돌아가, 이번에는 비워 두기로 정했다고 하겠습니다."
        : "Back to the start. This time the key was declared to leave a blank.",
      ko
        ? "주문은 남고 손님 칸만 빕니다. 누구의 주문이었는지는 이제 모릅니다."
        : "The orders stay and only the customer goes blank. Whose they were is no longer known.",
    ]),
    make(ko ? "찾는 데 드는 일" : "The search behind it", search, [
      ko
        ? "손님을 지울 때마다, 그 손님을 가리키는 주문이 없는지 찾아야 합니다."
        : "On every delete, the database must check that no order points to that customer.",
      ko
        ? "주문 표에 손님 번호의 색인이 없습니다. 그래서 처음부터 끝까지 읽습니다."
        : "The order table has no index on the customer number. So the database reads the whole table.",
      ko
        ? `주문 100만 줄에서 재었습니다. 손님 한 명에 ${MS.scan} ms 입니다.`
        : `Measured with a million orders, that is ${MS.scan} ms for a single customer.`,
      ko
        ? "손님 번호에 색인을 만들었습니다. 이 손님의 주문이 없는 것을 바로 압니다."
        : "Now we add an index on the customer number. It shows at once that there are no orders.",
      ko
        ? `${MS.index} ms 로 줄었습니다. PostgreSQL 은 이 색인을 저절로 만들지 않습니다.`
        : `It drops to ${MS.index} ms. PostgreSQL does not make this index on its own.`,
    ]),
  ];
}

const RULE: Record<LinkState["rule"], string | null> = {
  none: null,
  refused: "외래 키: 거절",
  plain: "외래 키",
  cascade: "함께 지우기",
  null: "비워 두기",
};
export function describe(s: ForeignKeyState): string {
  if (s.kind === "search")
    return [
      `읽은 칸 ${s.read}/${CELLS}`,
      s.index ? "색인 있음" : "색인 없음",
      s.asked ? "색인에서 찾아봄" : null,
      ...s.times.map((t) => `${t === "scan" ? "색인 없이" : "색인으로"} ${MS[t]} ms`),
    ]
      .filter(Boolean)
      .join(" / ");
  return [
    `손님 표 ${s.customers.map((c) => `${c.id} ${c.who.ko}${s.goneCustomers.includes(c.id) ? "(지움)" : ""}`).join(", ")}`,
    `주문 표 ${s.orders.map((o) => `${o.no} ${o.to ?? "빈칸"}${s.goneOrders.includes(o.no) ? "(지움)" : ""}`).join(", ")}`,
    s.look ? `${s.look}번 손님을 봄` : null,
    s.refused?.customer ? `${s.refused.customer}번 손님 지우기 거절` : null,
    s.refused?.order ? `${s.refused.order}번 주문 넣기 거절` : null,
    s.changed.length ? `바뀐 주문 ${s.changed.join(", ")}` : null,
    RULE[s.rule],
  ]
    .filter(Boolean)
    .join(" / ");
}
