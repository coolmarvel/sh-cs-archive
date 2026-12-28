// 주문 표를 세 가지로 나누고 다시 이어 본다. 양쪽에 남긴 열이 한쪽의 키가 아니면 없던 줄이 생긴다 (DB-009)
import type { Locale } from "@/lib/i18n/config";
import type { Tone } from "@/components/stage";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { UNA } from "@/animations/functional-dependency/frames";
import { BUSAN, JEJU, JON, MIA, SEOUL, type Word } from "@/animations/update-anomalies/ledger";

export interface Order {
  no: number;
  who: Word;
  city: Word;
}
export type Col = keyof Order;
/** 다시 이은 결과의 한 줄. left 와 right 는 이어진 두 줄이 각 표의 몇째 줄인가 */
export interface Joined extends Order {
  left: number;
  right: number;
}

export const ORDERS: readonly Order[] = [
  { no: 1, who: MIA, city: SEOUL },
  { no: 2, who: JON, city: BUSAN },
  { no: 3, who: MIA, city: SEOUL },
  { no: 4, who: UNA, city: SEOUL },
];

/** 고른 열만 남긴 표. 똑같은 줄은 하나로 */
export function project(rows: readonly Order[], cols: readonly Col[]): Order[] {
  return rows.filter((r, i) => rows.findIndex((x) => cols.every((c) => x[c] === r[c])) === i);
}
/** 두 표에 두는 열. by 가 양쪽에 남기는 열이다 */
export const COLS: Record<Col, readonly [readonly Col[], readonly Col[]]> = {
  city: [
    ["no", "city"],
    ["who", "city"],
  ],
  who: [
    ["no", "who"],
    ["who", "city"],
  ],
  no: [
    ["no", "who"],
    ["no", "city"],
  ],
};
/** 두 표를 by 열이 같은 줄끼리 잇는다 */
export function join(left: readonly Order[], right: readonly Order[], by: Col): Joined[] {
  return left.flatMap((l, i) =>
    right.flatMap((r, j) =>
      l[by] === r[by]
        ? [{ no: l.no, who: by === "city" ? r.who : l.who, city: r.city, left: i, right: j }]
        : [],
    ),
  );
}
export const isTrue = (row: Order) =>
  ORDERS.some((o) => o.no === row.no && o.who === row.who && o.city === row.city);

export interface SplitState {
  by: Col;
  view: "whole" | "split" | "joined";
  left: Order[];
  right: Order[];
  joined: Joined[];
  /** 두 표에서 눈여겨볼 줄: 왼쪽 표의 줄 번호, 오른쪽 표의 줄 번호 */
  look: { left: number[]; right: number[]; tone: Tone };
  /** 결과의 줄을 어떻게 칠하나: 참과 거짓을 갈라서, 어긋난 도시만, 모두 똑같이 */
  mark: "truth" | "clash" | "plain";
}

export function scenarios(locale: Locale): Scenario<SplitState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: SplitState[], captions: string[]): Scenario<SplitState> => ({
    label,
    frames: captions.map((caption, i): Frame<SplitState> => ({ state: states[i], caption })),
  });
  const none = { left: [], right: [], tone: "active" as const };
  const cut = (by: Col, rows: readonly Order[] = ORDERS): SplitState => ({
    by,
    view: "split",
    left: project(rows, COLS[by][0]),
    right: project(rows, COLS[by][1]),
    joined: [],
    look: none,
    mark: "truth",
  });
  const glue = (s: SplitState): SplitState => ({
    ...s,
    view: "joined",
    joined: join(s.left, s.right, s.by),
  });
  const first = (s: SplitState) => ({
    left: [0],
    right: s.right.flatMap((r, i) => (r[s.by] === s.left[0][s.by] ? [i] : [])),
    tone: "active" as const,
  });

  const city = cut("city");
  const one: SplitState[] = [
    { ...city, view: "whole" },
    city,
    { ...city, look: first(city) },
    { ...glue(city), joined: glue(city).joined.filter((r) => r.left === 0), look: first(city) },
    glue(city),
    { ...glue(city), mark: "plain" },
  ];

  const who = cut("who");
  const two: SplitState[] = [
    { ...who, view: "whole" },
    who,
    { ...who, look: first(who) },
    glue(who),
    { ...glue(who), look: { left: [], right: [0, 1, 2], tone: "violet" } },
  ];

  const no = cut("no");
  const late: SplitState = {
    ...no,
    right: no.right.map((r) => (r.no === 3 ? { ...r, city: JEJU } : r)),
  };
  const three: SplitState[] = [
    { ...no, view: "whole" },
    no,
    glue(no),
    { ...late, look: { left: [], right: [2], tone: "focus" } },
    { ...glue(late), mark: "clash" },
  ];

  return [
    make(ko ? "도시로 나누면" : "Cut on the city", one, [
      ko
        ? "주문 넷이 든 표입니다. 이 표를 둘로 나누겠습니다."
        : "A table of four orders. We are going to split it in two.",
      ko
        ? "도시를 양쪽에 남겼습니다. 이을 때는 도시가 같은 줄끼리 잇습니다."
        : "The city stays in both tables. To join them, rows with the same city are put together.",
      ko
        ? "1번부터 이어 봅니다. 서울이 적힌 손님은 민지와 유나, 둘입니다."
        : "We start with order 1. Two customers have Seoul: Mia and Una.",
      ko
        ? "그래서 1번이 두 줄이 됩니다. 유나의 1번 주문은 없던 것입니다."
        : "So order 1 comes out as two rows. Una never placed order 1.",
      ko
        ? "3번과 4번도 그렇습니다. 네 줄이 일곱 줄이 되고, 셋은 없던 주문입니다."
        : "The same goes for 3 and 4. Four rows have become seven, and three of them never existed.",
      ko
        ? "어느 줄이 가짜인지는 적혀 있지 않습니다. 1, 3, 4번이 누구의 주문인지 알 수 없습니다."
        : "Nothing says which rows are false. We can no longer tell whose orders 1, 3 and 4 were.",
    ]),
    make(ko ? "손님으로 나누면" : "Cut on the customer", two, [
      ko
        ? "같은 표를 이번에는 손님을 양쪽에 남겨 나누겠습니다."
        : "The same table. This time the customer will stay in both parts.",
      ko
        ? "오른쪽 표는 손님마다 한 줄입니다. 민지의 똑같은 두 줄이 하나가 됐습니다."
        : "The table on the right has one row per customer. The two equal rows of Mia became one.",
      ko
        ? "1번의 손님은 민지입니다. 오른쪽 표에 민지는 한 줄뿐입니다."
        : "The customer of order 1 is Mia. There is just one row for Mia in the other table.",
      ko
        ? "주문마다 짝이 하나씩이라, 이으면 처음의 네 줄 그대로입니다."
        : "Each order finds exactly one match, so the join gives the four rows we started with.",
      ko
        ? "양쪽에 남긴 손님이 한쪽 표의 키이기 때문입니다. 이것이 무손실 분해입니다."
        : "That is because the customer is the key of one of the tables. The split is lossless.",
    ]),
    make(ko ? "주문으로 나누면" : "Cut on the order", three, [
      ko
        ? "이번에는 주문 번호를 양쪽에 남겨 보겠습니다."
        : "Now let us keep the order number in both parts.",
      ko
        ? "주문 번호는 두 표 모두에서 키입니다. 두 표 모두 네 줄입니다."
        : "The order number is the key of both tables. Both have four rows.",
      ko
        ? "이으면 처음의 네 줄 그대로입니다. 잃은 것은 없습니다."
        : "The join gives the four rows we started with. Nothing is lost.",
      ko
        ? "그런데 3번의 도시만 제주로 고쳐도 막히지 않습니다."
        : "But we can change the city of order 3 to Jeju, and nothing stops us.",
      ko
        ? "민지의 도시가 둘이 됐습니다. 손님과 도시가 다른 표에 있어 견줄 곳이 없습니다."
        : "Now Mia has two cities. Customer and city are in different tables, so neither can check.",
    ]),
  ];
}

const row = (r: Order, cols: readonly Col[]) =>
  cols
    .map((c) => {
      const value = r[c];
      return typeof value === "number" ? value : value.ko;
    })
    .join(" ");

export function describe(s: SplitState): string {
  const every: Col[] = ["no", "who", "city"];
  if (s.view === "whole") return `주문 표 ${ORDERS.map((r) => row(r, every)).join(", ")} / ${s.by}`;
  const [a, b] = COLS[s.by];
  return [
    `왼쪽 표 ${s.left.map((r) => row(r, a)).join(", ")}`,
    `오른쪽 표 ${s.right.map((r) => row(r, b)).join(", ")}`,
    s.look.left.length || s.look.right.length
      ? `볼 줄 ${s.look.left.map((i) => i + 1).join(" ")} : ${s.look.right.map((i) => i + 1).join(" ")}`
      : null,
    s.view === "joined"
      ? `이은 결과 ${s.joined.map((r) => row(r, every) + (s.mark === "truth" && !isTrue(r) ? " (없던 줄)" : "")).join(", ")}`
      : null,
  ]
    .filter(Boolean)
    .join(" / ");
}
