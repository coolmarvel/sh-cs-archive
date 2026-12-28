// 여러 열의 색인 (DB-003). 앞의 열로 먼저 줄을 세우고, 앞의 열이 같을 때만 뒤의 열로 줄을 세운다.
// 잎 넷에 항목을 셋씩 담고, 실제로 차례대로 읽으며 단계를 만든다. 위쪽 페이지는 그리지 않는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export interface Entry {
  customer: number;
  day: number;
}

/** 손님 넷이 주문한 날짜 */
const DAYS: readonly (readonly [number, readonly number[]])[] = [
  [7, [2, 5, 9]],
  [18, [5]],
  [25, [2, 5, 7, 8]],
  [34, [5, 6, 8, 9]],
];
export const ENTRIES: readonly Entry[] = DAYS.flatMap(([customer, days]) =>
  days.map((day) => ({ customer, day })),
);
export const PER_LEAF = 3;
export const LEAVES = ENTRIES.length / PER_LEAF;

export type Order = "customer" | "day";
/** 색인의 차례대로 늘어놓은 항목 (ENTRIES 의 번호) */
export const sorted = (order: Order): readonly number[] =>
  ENTRIES.map((_, i) => i).toSorted((a, b) => {
    const [x, y] = [ENTRIES[a], ENTRIES[b]];
    return order === "customer"
      ? x.customer - y.customer || x.day - y.day
      : x.day - y.day || x.customer - y.customer;
  });

/** 묻는 것: 손님(없으면 아무나)과 날짜의 처음과 끝 */
export interface Question {
  customer: number | null;
  from: number;
  to: number;
}
export const BOTH: Question = { customer: 25, from: 5, to: 7 };
export const DAY_ONLY: Question = { customer: null, from: 5, to: 5 };

export const fits = (e: Entry, q: Question) =>
  (q.customer === null || e.customer === q.customer) && e.day >= q.from && e.day <= q.to;

/** 처음부터 끝까지 이어서 읽어야 하는 자리: 첫 항목의 자리와 멈추는 자리 */
export function span(order: Order, q: Question): { start: number; stop: number } {
  const list = sorted(order).map((i) => ENTRIES[i]);
  if (order === "customer" && q.customer === null) return { start: 0, stop: list.length };
  const inside = (e: Entry) =>
    order === "customer" ? fits(e, q) : e.day >= q.from && e.day <= q.to;
  const start = list.findIndex(inside);
  const past = list.findIndex((e, i) => i > start && !inside(e));
  return { start, stop: past < 0 ? list.length : past };
}

export interface MultiState {
  order: Order;
  question: Question | null;
  /** 읽은 자리의 처음과 끝(끝은 읽지 않음) */
  start: number;
  end: number;
  /** 지금 읽는 자리들 */
  now: readonly number[];
  /** 범위를 벗어나 멈춘 자리 */
  stop: number | null;
  /** 차례를 설명하느라 짚은 손님 */
  mark: number | null;
  done: boolean;
}

export const leafOf = (seat: number) => Math.floor(seat / PER_LEAF);
/** 읽은 자리 가운데 묻는 것에 맞는 항목 */
export const hits = (s: MultiState): readonly number[] =>
  s.question
    ? sorted(s.order).filter(
        (i, at) => at >= s.start && at < s.end && fits(ENTRIES[i], s.question!),
      )
    : [];
/** 읽은 잎. 멈춘 항목이 든 잎도 읽은 것이다 */
export const leavesRead = (s: MultiState): readonly number[] => {
  const seats = Array.from({ length: s.end - s.start }, (_, i) => s.start + i);
  if (s.stop !== null) seats.push(s.stop);
  return [...new Set(seats.map(leafOf))];
};
/** 본 항목의 수. 멈춘 항목도 본 것이다 */
export const looked = (s: MultiState) => s.end - s.start + (s.stop === null ? 0 : 1);

export function scenarios(locale: Locale): Scenario<MultiState>[] {
  const ko = locale === "ko";
  const base: MultiState = {
    order: "customer",
    question: null,
    start: 0,
    end: 0,
    now: [],
    stop: null,
    mark: null,
    done: false,
  };
  const step = (part: Partial<MultiState>, caption: string): Frame<MultiState> => ({
    state: { ...base, ...part },
    caption,
  });
  const a = span("customer", BOTH);
  const both = { question: BOTH, start: a.start };
  const day = { question: DAY_ONLY, start: 0 };
  const b = span("day", BOTH);
  const other = { order: "day" as const, question: BOTH, start: b.start };
  const seats = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => from + i);
  return [
    {
      label: ko ? "둘 다 물으면" : "Asking for both",
      frames: [
        step(
          { question: BOTH, start: a.start, end: a.start },
          ko
            ? "색인에 손님과 날짜를 함께 적었습니다. 먼저 손님 번호의 차례입니다."
            : "The index holds the customer and the day. It is in order of the customer first.",
        ),
        step(
          { question: BOTH, start: a.start, end: a.start, mark: 25 },
          ko
            ? "손님이 같으면 날짜의 차례입니다. 25번은 2, 5, 7, 8일입니다."
            : "For the same customer it is in order of the day. For 25: days 2, 5, 7 and 8.",
        ),
        step(
          { ...both, end: a.start + 1, now: [a.start] },
          ko
            ? "25번의 5일부터 7일까지를 찾습니다. 25번 5일로 바로 내려갑니다."
            : "We want customer 25, days 5 to 7. We go straight to 25 and day 5.",
        ),
        step(
          { ...both, end: a.start + 2, now: [a.start + 1] },
          ko
            ? "바로 다음이 25번 7일입니다. 이것도 답입니다."
            : "The very next entry is 25 and day 7. That is an answer too.",
        ),
        step(
          { ...both, end: a.stop, stop: a.stop, done: true },
          ko
            ? "다음은 8일이라 멈춥니다. 답 둘이 나란히 있어 셋만 보았습니다."
            : "Next is day 8, so we stop. The two answers sat side by side; we looked at three.",
        ),
      ],
    },
    {
      label: ko ? "날짜만 물으면" : "Only the day",
      frames: [
        step(
          { question: DAY_ONLY },
          ko
            ? "이번에는 손님을 가리지 않고 5일의 주문을 모두 찾습니다."
            : "This time we want every order of day 5, whoever the customer is.",
        ),
        step(
          { ...day, end: 3, now: seats(0, 3) },
          ko
            ? "첫 잎에 7번의 5일이 있습니다. 하지만 뒤의 손님에게도 5일이 있을 수 있습니다."
            : "The first leaf has day 5 for customer 7. Later customers may have a day 5 too.",
        ),
        step(
          { ...day, end: 6, now: seats(3, 6) },
          ko
            ? "둘째 잎에 18번과 25번의 5일이 있습니다."
            : "The second leaf has day 5 for customers 18 and 25.",
        ),
        step(
          { ...day, end: 9, now: seats(6, 9) },
          ko ? "셋째 잎에 34번의 5일이 있습니다." : "The third leaf has day 5 for customer 34.",
        ),
        step(
          { ...day, end: 12, now: seats(9, 12) },
          ko
            ? "넷째 잎에는 없습니다. 이것도 읽어 봐야 압니다."
            : "The fourth leaf has none. Even that takes reading it.",
        ),
        step(
          { ...day, end: 12, done: true },
          ko
            ? "5일이 손님마다 흩어져 있어, 넷을 찾으려고 네 잎을 모두 읽었습니다."
            : "Day 5 is scattered over the customers. Finding four entries took all four leaves.",
        ),
      ],
    },
    {
      label: ko ? "차례를 바꾸면" : "The other order",
      frames: [
        step(
          { question: BOTH, start: a.start, end: a.start },
          ko
            ? "같은 항목을 날짜 먼저, 그다음 손님의 차례로 바꿔 보겠습니다."
            : "Now let us put the same entries in order of the day first, then the customer.",
        ),
        step(
          { ...other, end: b.start },
          ko
            ? "이제 날짜의 차례입니다. 같은 날 안에서는 손님 번호의 차례입니다."
            : "Now it is in order of the day. Within a day, it is in order of the customer.",
        ),
        step(
          { ...other, end: b.start + 1, now: [b.start] },
          ko
            ? "다시 25번의 5일부터 7일까지입니다. 5일의 첫 항목은 7번 손님입니다."
            : "Again customer 25, days 5 to 7. The first entry of day 5 is customer 7.",
        ),
        step(
          { ...other, end: 6, now: seats(b.start + 1, 6) },
          ko
            ? "25번의 5일이 있습니다. 곁에는 18번과 34번이 섞여 있습니다."
            : "There is day 5 for 25, with customers 18 and 34 mixed in around it.",
        ),
        step(
          { ...other, end: b.stop, now: seats(6, b.stop), stop: b.stop },
          ko
            ? "25번의 7일을 얻고, 8일을 보고 멈춥니다."
            : "We get day 7 for 25, and stop on seeing day 8.",
        ),
        step(
          { ...other, end: b.stop, stop: b.stop, done: true },
          ko
            ? "같은 둘을 얻는 데 일곱을 보았습니다. 손님이 앞일 때는 셋이었습니다."
            : "The same two answers took seven entries. With the customer first, it was three.",
        ),
      ],
    },
  ];
}

export function describe(s: MultiState): string {
  const list = sorted(s.order).map((i) => `${ENTRIES[i].customer}/${ENTRIES[i].day}`);
  const q = s.question
    ? `손님 ${s.question.customer ?? "아무나"} 날짜 ${s.question.from}~${s.question.to}`
    : "물은 것 없음";
  const got = hits(s).map((i) => `${ENTRIES[i].customer}/${ENTRIES[i].day}`);
  return `색인 ${list.join(" ")}. ${q}, 본 항목 ${looked(s)}, 읽은 잎 ${leavesRead(s).length}, 얻은 것 ${got.join(" ") || "없음"}${s.mark ? `, 짚은 손님 ${s.mark}` : ""}${s.now.length ? `, 지금 ${s.now.join(" ")}` : ""}${s.done ? ", 끝" : ""}`;
}
