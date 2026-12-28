// 전화번호를 키로 쓸 때와 번호를 따로 매길 때 (DB-009). 키는 다른 표에 복사되는 값이라, 바뀌면 복사된 곳도 함께 바뀌어야 한다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { JON, MIA, type Word } from "@/animations/update-anomalies/ledger";

export interface Customer {
  id: number;
  phone: string;
  who: Word;
}
/** 주문 한 줄. ref 는 손님 표의 키를 옮겨 적은 값 */
export interface Order {
  no: number;
  ref: string;
}

const OLD = "1111";
const NEW = "3333";
export const PEOPLE: readonly Customer[] = [
  { id: 1, phone: OLD, who: MIA },
  { id: 2, phone: "2222", who: JON },
];
const BUYERS = [1, 2, 1, 1];

export type KeyKind = "phone" | "id";
const refOf = (c: Customer, key: KeyKind) => (key === "phone" ? c.phone : String(c.id));
export const ordersBy = (key: KeyKind): Order[] =>
  BUYERS.map((id, i) => ({
    no: i + 1,
    ref: refOf(
      PEOPLE.find((p) => p.id === id)!,
      key,
    ),
  }));

/** 손님을 찾지 못하는 주문 */
export const lost = (people: readonly Customer[], orders: readonly Order[], key: KeyKind) =>
  orders.filter((o) => !people.some((p) => refOf(p, key) === o.ref)).map((o) => o.no);

export interface KeyChoiceState {
  key: KeyKind;
  people: Customer[];
  orders: Order[] | null;
  /** 민지를 가리키는 칸을 짚는다 */
  point: boolean;
  /** 방금 바뀐 칸들 */
  changed: string[];
  /** 가리킬 곳을 잃은 주문 */
  lost: number[];
  /** 같은 사람으로 보이는 손님 줄 */
  twins: number[];
  /** 전화번호에 유일 제약이 있나 */
  unique: boolean;
  refused: number | null;
}

export function scenarios(locale: Locale): Scenario<KeyChoiceState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: KeyChoiceState[],
    captions: string[],
  ): Scenario<KeyChoiceState> => ({
    label,
    frames: captions.map((caption, i): Frame<KeyChoiceState> => ({ state: states[i], caption })),
  });
  const base = (key: KeyKind): KeyChoiceState => ({
    key,
    people: [...PEOPLE],
    orders: ordersBy(key),
    point: false,
    changed: [],
    lost: [],
    twins: [],
    unique: false,
    refused: null,
  });
  const moved = PEOPLE.map((p) => (p.id === 1 ? { ...p, phone: NEW } : p));

  const a = base("phone");
  const followed = a.orders!.map((o) => (o.ref === OLD ? { ...o, ref: NEW } : o));
  const mine = a.orders!.filter((o) => o.ref === OLD).map((o) => `ref-${o.no}`);
  const natural: KeyChoiceState[] = [
    a,
    { ...a, point: true },
    { ...a, people: moved, changed: ["phone-1"], lost: lost(moved, a.orders!, "phone") },
    { ...a, people: moved, orders: followed, changed: ["phone-1", ...mine] },
    { ...a, people: moved, orders: followed, point: true },
  ];

  const b = base("id");
  const surrogate: KeyChoiceState[] = [
    b,
    { ...b, point: true },
    { ...b, people: moved, changed: ["phone-1"] },
    { ...b, people: moved, point: true },
  ];

  const again: Customer = { id: 3, phone: OLD, who: MIA };
  // 지운 줄이 쓴 3은 다시 내주지 않는다. 거절되는 줄이 받는 번호는 4다
  const retry: Customer = { id: 4, phone: OLD, who: MIA };
  const c = { ...base("id"), orders: null };
  const twice: KeyChoiceState[] = [
    c,
    { ...c, people: [...PEOPLE, again], changed: ["id-3", "phone-3", "who-3"] },
    { ...c, people: [...PEOPLE, again], twins: [1, 3] },
    { ...c, unique: true },
    { ...c, people: [...PEOPLE, retry], unique: true, refused: 4 },
  ];

  return [
    make(ko ? "전화번호를 키로" : "Phone as the key", natural, [
      ko
        ? "손님 표의 키를 전화번호로 정했습니다. 주문 표에는 산 사람의 키를 적습니다."
        : "The phone number is the key of the customer table. Orders hold the key of the buyer.",
      ko
        ? "그래서 민지의 전화번호가 손님 표에 한 번, 주문 표에 세 번 적혀 있습니다."
        : "So Mia's phone number is written once among the customers and three times in the orders.",
      ko
        ? "민지가 번호를 바꿨습니다. 손님 표만 고치면 주문 셋이 주인을 잃습니다."
        : "Mia gets a new number. Change only the customer table, and three orders lose their owner.",
      ko
        ? "주문의 세 칸도 함께 고쳐야 합니다. 번호 하나가 바뀌어 네 칸을 고쳤습니다."
        : "The three cells in the orders have to follow. One new number, four cells changed.",
      ko
        ? "키는 다른 표에 복사되는 값입니다. 바뀔 수 있는 값이면 바뀔 때마다 이렇습니다."
        : "A key is a value that gets copied into other tables. If it can change, this happens every time.",
    ]),
    make(ko ? "번호를 따로" : "A number of its own", surrogate, [
      ko
        ? "이번에는 뜻이 없는 번호를 매겨 키로 씁니다. 전화번호는 보통 열이 됩니다."
        : "This time a number without a meaning is the key. The phone is an ordinary column.",
      ko ? "주문 셋은 민지를 1번으로 가리킵니다." : "Three orders point at Mia as number 1.",
      ko
        ? "민지가 전화번호를 바꿨습니다. 고칠 칸은 하나뿐입니다."
        : "Mia gets a new phone number. There is only one cell to change.",
      ko
        ? "1번은 그대로라 주문은 손대지 않습니다. 누구인지는 손님 표에서 찾습니다."
        : "Number 1 stays, so the orders are left alone. To see who it is, look in the customer table.",
    ]),
    make(ko ? "번호만 믿으면" : "Only the number", twice, [
      ko
        ? "번호만 키로 두었습니다. 전화번호에는 아무 약속이 없습니다."
        : "The number is the key. Nothing is promised about the phone.",
      ko
        ? "민지가 또 가입했습니다. 새 번호 3이 붙으니 그대로 들어갑니다."
        : "Mia signs up again. The row gets the new number 3, so it goes straight in.",
      ko
        ? "번호는 다르지만 같은 사람이 둘입니다. 주문도 두 번호로 갈릴 수 있습니다."
        : "The numbers differ, but it is one person twice. Orders may end up under either number.",
      ko
        ? "겹친 줄을 지우고, 전화번호에도 겹치지 않는다는 약속을 겁니다."
        : "We remove the double and promise that phone numbers do not repeat either.",
      ko
        ? "이제 같은 전화번호가 또 오면 표가 받지 않습니다. 내준 번호 4는 비게 됩니다."
        : "Now the table refuses a phone number that is already there. The number 4 it had taken stays unused.",
    ]),
  ];
}

export function describe(s: KeyChoiceState): string {
  const person = (p: Customer) =>
    [...(s.key === "id" ? [String(p.id)] : []), p.phone, p.who.ko].join(" ");
  return [
    `키는 ${s.key === "id" ? "번호" : "전화번호"}`,
    `손님 표 ${s.people.map(person).join(", ")}`,
    s.orders ? `주문 표 ${s.orders.map((o) => `${o.no} ${o.ref}`).join(", ")}` : null,
    s.point ? "민지를 가리키는 칸을 짚음" : null,
    s.lost.length ? `손님을 잃은 주문 ${s.lost.join(", ")}` : null,
    s.twins.length ? `겹친 손님 ${s.twins.join(", ")}` : null,
    s.unique ? "전화번호는 겹칠 수 없음" : null,
    s.refused === null ? null : `${s.refused}번 줄은 거절됨`,
  ]
    .filter(Boolean)
    .join(" / ");
}
