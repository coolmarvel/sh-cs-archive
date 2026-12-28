// 그때의 값과 지금의 값: 지금 값으로 더하면, 받은 값을 적어 두면, 기간을 적어 두면 (DB-009)
import type { Locale } from "@/lib/i18n/config";
import type { Tone } from "@/components/stage";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { CUP, PEN, type Word } from "@/animations/update-anomalies/ledger";

export interface Line {
  no: number;
  item: Word;
  qty: number;
  /** 주문할 때 받은 값 */
  paid: number;
}
export interface Product {
  item: Word;
  price: number;
}
const LINES: readonly Line[] = [
  { no: 1, item: PEN, qty: 2, paid: 2 },
  { no: 1, item: CUP, qty: 1, paid: 7 },
  { no: 2, item: PEN, qty: 5, paid: 2 },
];
const PRODUCTS: readonly Product[] = [
  { item: PEN, price: 2 },
  { item: CUP, price: 7 },
];
/** 주문마다의 합계. way 가 today 면 상품 표의 지금 값으로, paid 면 적어 둔 받은 값으로 더한다 */
export function totals(
  lines: readonly Line[],
  products: readonly Product[],
  way: "today" | "paid",
): { no: number; sum: number }[] {
  const price = (l: Line) =>
    way === "paid" ? l.paid : products.find((p) => p.item === l.item)!.price;
  return [...new Set(lines.map((l) => l.no))].map((no) => ({
    no,
    sum: lines.filter((l) => l.no === no).reduce((a, l) => a + l.qty * price(l), 0),
  }));
}

export interface SumState {
  kind: "sum";
  /** 받은 값 열을 두었나 */
  paid: boolean;
  lines: readonly Line[];
  products: readonly Product[];
  answer: readonly { no: number; sum: number }[];
  /** 값을 고치기 전에 받은 답인가 */
  old: boolean;
  tones: Record<string, Tone>;
}

/** 값 하나가 이어진 기간. to 는 그 기간에 들지 않는 첫날이고, null 이면 끝이 없다 */
export interface Period {
  price: number;
  from: string;
  to: string | null;
}
export const holds = (p: Period, day: string) => p.from <= day && (p.to === null || day < p.to);
export const overlaps = (a: Period, b: Period) =>
  (a.to === null || b.from < a.to) && (b.to === null || a.from < b.to);
export const priceOn = (periods: readonly Period[], day: string) =>
  periods.find((p) => holds(p, day))?.price ?? null;
/** 1월 1일부터 몇 달째인가. 그림의 가로 자리 */
export function monthAt(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return m - 1 + (d - 1) / new Date(Date.UTC(y, m, 0)).getUTCDate();
}

const FIRST: readonly Period[] = [
  { price: 2, from: "2026-01-01", to: "2026-03-01" },
  { price: 3, from: "2026-03-01", to: null },
];
export interface DatesState {
  kind: "dates";
  periods: readonly Period[];
  ask: string | null;
  refused: Period | null;
  /** 방금 고치거나 넣은 기간의 값 */
  changed: readonly number[];
}
export type HistoryState = SumState | DatesState;

export function scenarios(locale: Locale): Scenario<HistoryState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: HistoryState[],
    captions: string[],
  ): Scenario<HistoryState> => ({
    label,
    frames: captions.map((caption, i): Frame<HistoryState> => ({ state: states[i], caption })),
  });
  const raised = PRODUCTS.map((p) => (p.item === PEN ? { ...p, price: 3 } : p));
  const paint = (keys: readonly string[], tone: Tone): Record<string, Tone> =>
    Object.fromEntries(keys.map((k) => [k, tone]));
  const sums = ["sum-1", "sum-2"];

  const before = totals(LINES, PRODUCTS, "today");
  const after = totals(LINES, raised, "today");
  const base: SumState = {
    kind: "sum",
    paid: false,
    lines: LINES,
    products: PRODUCTS,
    answer: before,
    old: false,
    tones: {},
  };
  const today: SumState[] = [
    { ...base, tones: paint(sums, "active") },
    { ...base, products: raised, old: true, tones: { "price-pen": "focus" } },
    { ...base, products: raised, answer: after, tones: paint(sums, "danger") },
    {
      ...base,
      products: raised,
      answer: after,
      tones: { ...paint(sums, "danger"), "price-pen": "danger" },
    },
  ];

  const kept: SumState = { ...base, paid: true };
  const pens = ["paid-0", "paid-2"];
  const more: readonly Line[] = [...LINES, { no: 3, item: PEN, qty: 1, paid: 3 }];
  const written: SumState[] = [
    { ...kept, tones: { ...paint(pens, "active"), "price-pen": "active" } },
    {
      ...kept,
      products: raised,
      old: true,
      tones: { ...paint(pens, "done"), "price-pen": "focus" },
    },
    { ...kept, products: raised, tones: paint([...pens, ...sums], "done") },
    {
      ...kept,
      products: raised,
      lines: more,
      answer: totals(more, raised, "paid"),
      tones: paint(["no-3", "item-3", "qty-3", "paid-3", "order-3", "sum-3"], "focus"),
    },
  ];

  const dates: DatesState = {
    kind: "dates",
    periods: FIRST,
    ask: null,
    refused: null,
    changed: [],
  };
  const closed: readonly Period[] = [
    FIRST[0],
    { ...FIRST[1], to: "2026-06-01" },
    { price: 4, from: "2026-06-01", to: null },
  ];
  const period: DatesState[] = [
    dates,
    { ...dates, ask: "2026-02-10" },
    { ...dates, ask: "2026-03-01" },
    { ...dates, refused: { price: 5, from: "2026-02-15", to: "2026-04-01" } },
    { ...dates, periods: closed, changed: [3, 4] },
  ];

  return [
    make(ko ? "지금 값으로 더하면" : "With the price of today", today, [
      ko
        ? `주문에는 개수만 적고 값은 상품 표에서 가져와 더합니다. ${before[0].sum} 과 ${before[1].sum} 입니다.`
        : `Orders hold only the quantity. The price comes from the products. We get ${before[0].sum} and ${before[1].sum}.`,
      ko
        ? "펜 값을 2 에서 3 으로 올립니다. 상품 표의 한 칸만 고쳤습니다."
        : "The price of a pen goes up from 2 to 3. We changed one cell in the product table.",
      ko
        ? `지난 주문을 다시 더하니 ${after[0].sum} 과 ${after[1].sum} 입니다. 손님이 낸 돈과 다릅니다.`
        : `Added up again, the old orders come to ${after[0].sum} and ${after[1].sum}. That is not what was paid.`,
      ko
        ? "그때 펜이 2 였다는 것은 이제 어디에도 없습니다. 3 으로 덮어썼기 때문입니다."
        : "That a pen cost 2 back then is written nowhere now. The 3 replaced it.",
    ]),
    make(ko ? "받은 값을 적어 두면" : "With the price paid", written, [
      ko
        ? "이번에는 주문할 때 받은 값도 적었습니다. 펜의 2 가 두 표에 모두 있습니다."
        : "This time the price paid is written with the order. The 2 of the pen is in both tables.",
      ko
        ? "펜 값을 3 으로 올립니다. 받은 값은 따라 바뀌지 않아야 맞습니다."
        : "The price of a pen goes up to 3. The price paid must not follow.",
      ko
        ? `지난 주문은 여전히 ${before[0].sum} 과 ${before[1].sum} 입니다. 손님이 낸 돈 그대로입니다.`
        : `The old orders still come to ${before[0].sum} and ${before[1].sum}, exactly what was paid.`,
      ko
        ? "새 주문에는 3 이 적힙니다. 하나는 지금 파는 값, 하나는 그때 받은 값입니다."
        : "A new order gets a 3. One is the price now, the other is the price paid at the time.",
    ]),
    make(ko ? "기간을 적어 두면" : "With dates", period, [
      ko
        ? "펜 값마다 언제부터 언제까지였는지 적었습니다. 2 였다가 3월 1일부터 3 입니다."
        : "For each price of the pen we wrote from when to when. It was 2, and from March 1 it is 3.",
      ko
        ? "2월 10일의 값을 묻습니다. 그날이 든 기간을 찾으니 2 입니다."
        : "What did it cost on February 10? We look for the period with that day. It is 2.",
      ko
        ? "3월 1일은 어느 쪽일까요? 기간은 끝나는 날을 빼고 치므로 3 입니다."
        : "Which one is March 1? A period does not include its end day, so it is 3.",
      ko
        ? "2월 15일부터 4월 1일까지를 5 로 넣어 봅니다. 다른 기간과 겹쳐 거절됩니다."
        : "We try to add a 5 from February 15 to April 1. It overlaps other periods and is refused.",
      ko
        ? "6월 1일부터 4 로 올립니다. 3 의 기간을 그날로 닫고 새 기간을 엽니다."
        : "From June 1 the price is 4. We close the period of the 3 on that day and open a new one.",
    ]),
  ];
}

export function describe(s: HistoryState): string {
  if (s.kind === "dates") {
    const show = (p: Period) => `${p.price} (${p.from} ~ ${p.to ?? "끝 없음"})`;
    return [
      s.periods.map(show).join(", "),
      s.ask ? `${s.ask} 의 값 ${priceOn(s.periods, s.ask)}` : null,
      s.refused ? `거절 ${show(s.refused)}` : null,
      s.changed.length ? `바뀐 기간 ${s.changed.join(", ")}` : null,
    ]
      .filter(Boolean)
      .join(" / ");
  }
  const marks = Object.entries(s.tones).map(([k, t]) => `${k} ${t}`);
  return [
    `주문 상품 표 ${s.lines.map((l) => `${l.no} ${l.item.ko} ${l.qty}${s.paid ? ` ${l.paid}` : ""}`).join(", ")}`,
    `상품 표 ${s.products.map((p) => `${p.item.ko} ${p.price}`).join(", ")}`,
    `합계 ${s.answer.map((a) => `${a.no}번 ${a.sum}`).join(", ")}${s.old ? " (고치기 전의 답)" : ""}`,
    marks.join(", "),
  ].join(" / ");
}
