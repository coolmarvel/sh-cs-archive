// 색인이 알아보는 조건 (DB-003). 찾는 것이 색인의 차례에서 이어져 있어야 한다.
// 앞 글자를 알면 이어져 있고, 뒤 글자나 달만 알면 흩어져 있다. 달의 차례로 만든 색인에서는 다시 이어진다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const PER_LEAF = 3;
export const NAMES = [
  "ana",
  "ben",
  "dan",
  "eva",
  "jim",
  "jon",
  "mia",
  "min",
  "sam",
  "sue",
  "tom",
  "zoe",
] as const;
export const DATES = [
  "2023-03",
  "2023-05",
  "2023-11",
  "2024-01",
  "2024-05",
  "2024-08",
  "2024-12",
  "2025-05",
  "2025-06",
  "2025-07",
  "2025-10",
  "2025-12",
] as const;
export const monthOf = (date: string) => date.slice(5);
/** 달의 차례. 같은 달은 날짜의 차례 */
export const BY_MONTH: readonly string[] = DATES.toSorted(
  (a, b) => monthOf(a).localeCompare(monthOf(b)) || a.localeCompare(b),
);
export const LEAVES = NAMES.length / PER_LEAF;

export type List = "names" | "dates" | "months";
export const listOf = (list: List): readonly string[] =>
  list === "names" ? NAMES : list === "dates" ? DATES : BY_MONTH;

export type Ask = "start" | "end" | "month";
export const MONTH = "05";
export const matches = (ask: Ask, value: string) =>
  ask === "start"
    ? value.startsWith("mi")
    : ask === "end"
      ? value.endsWith("n")
      : monthOf(value) === MONTH;

export interface CondState {
  list: List;
  ask: Ask;
  /** 읽은 자리의 처음과 끝(끝은 읽지 않음) */
  start: number;
  end: number;
  /** 지금 읽는 자리의 처음. 여기부터 end 까지가 지금 읽는 것이다. 없으면 null */
  now: number | null;
  stop: number | null;
  done: boolean;
}

export const leafOf = (seat: number) => Math.floor(seat / PER_LEAF);
export const hits = (s: CondState) =>
  listOf(s.list).filter((x, at) => at >= s.start && at < s.end && matches(s.ask, x));
/** 읽은 잎. 멈춘 항목이 든 잎도 읽은 것이다 */
export const leavesRead = (s: CondState) => {
  const seats = Array.from({ length: s.end - s.start }, (_, i) => s.start + i);
  if (s.stop !== null) seats.push(s.stop);
  return [...new Set(seats.map(leafOf))];
};

export function scenarios(locale: Locale): Scenario<CondState>[] {
  const ko = locale === "ko";
  const step = (
    part: Pick<CondState, "list" | "ask"> & Partial<CondState>,
    caption: string,
  ): Frame<CondState> => ({
    state: { start: 0, end: 0, now: null, stop: null, done: false, ...part },
    caption,
  });
  const start = { list: "names" as const, ask: "start" as const };
  const end = { list: "names" as const, ask: "end" as const };
  const dates = { list: "dates" as const, ask: "month" as const };
  const months = { list: "months" as const, ask: "month" as const };
  const first = NAMES.findIndex((x) => matches("start", x));
  const may = BY_MONTH.findIndex((x) => matches("month", x));
  return [
    {
      label: ko ? "앞 글자로" : "By the first letters",
      frames: [
        step(
          { ...start, start: first, end: first },
          ko
            ? "이름의 색인입니다. mi 로 시작하는 이름을 찾습니다."
            : "An index on names. We look for the names that start with mi.",
        ),
        step(
          { ...start, start: first, end: first + 1, now: first },
          ko
            ? "차례대로이니 mi 가 시작되는 자리로 바로 내려갑니다. mia 가 있습니다."
            : "It is in order, so we go straight to where mi begins. There is mia.",
        ),
        step(
          { ...start, start: first, end: first + 2, now: first + 1 },
          ko
            ? "바로 다음이 min 입니다. 같은 글자로 시작하는 이름은 이어져 있습니다."
            : "Right after it is min. Names with the same first letters sit together.",
        ),
        step(
          { ...start, start: first, end: first + 2, stop: first + 2, done: true },
          ko
            ? "다음은 sam 이라 멈춥니다. 잎 하나에서 끝났습니다."
            : "Next is sam, so we stop. One leaf was enough.",
        ),
      ],
    },
    {
      label: ko ? "뒤 글자로" : "By the last letter",
      frames: [
        step(
          end,
          ko
            ? "이번에는 n 으로 끝나는 이름입니다. 어디서 시작해야 할지 알 수 없습니다."
            : "Now the names that end with n. There is no telling where to start.",
        ),
        step(
          { ...end, end: 3, now: 0 },
          ko
            ? "첫 잎부터 봅니다. ben 과 dan 이 있습니다."
            : "We begin with the first leaf. It has ben and dan.",
        ),
        step(
          { ...end, end: 6, now: 3 },
          ko ? "둘째 잎에는 jon 이 있습니다." : "The second leaf has jon.",
        ),
        step(
          { ...end, end: 9, now: 6 },
          ko ? "셋째 잎에는 min 이 있습니다." : "The third leaf has min.",
        ),
        step(
          { ...end, end: 12, now: 9 },
          ko
            ? "넷째 잎에는 없습니다. 그것도 읽어 봐야 압니다."
            : "The fourth leaf has none. Even that takes reading it.",
        ),
        step(
          { ...end, end: 12, done: true },
          ko
            ? "첫 글자의 차례라 끝 글자는 흩어져 있습니다. 색인의 차례가 소용없습니다."
            : "In order of the first letter, last letters are scattered. The order is no help.",
        ),
      ],
    },
    {
      label: ko ? "달로 물으면" : "By month",
      frames: [
        step(
          dates,
          ko
            ? "날짜의 색인입니다. 해와 상관없이 5월의 주문을 모두 찾습니다."
            : "An index on dates. We want every order placed in May, in any year.",
        ),
        step(
          { ...dates, end: 12, now: 0 },
          ko
            ? "해가 먼저인 차례라 5월은 해마다 떨어져 있습니다. 네 잎을 모두 읽어야 합니다."
            : "The year comes first, so each May is far from the next. All four leaves are read.",
        ),
        step(
          { ...months, start: may, end: may },
          ko
            ? "같은 날짜로 '달' 의 색인을 따로 만듭니다. 이제 달의 차례입니다."
            : "From the same dates we build an index on the month. Now it is in order of the month.",
        ),
        step(
          { ...months, start: may, end: may + 3, now: may },
          ko
            ? "05 가 시작되는 자리로 내려가 옆으로 읽습니다. 5월 셋이 이어져 있습니다."
            : "We go down to where 05 begins and read sideways. The three Mays sit together.",
        ),
        step(
          { ...months, start: may, end: may + 3, stop: may + 3, done: true },
          ko
            ? "06 을 보고 멈춥니다. 네 잎 대신 두 잎만 읽었습니다."
            : "We stop on seeing 06. Two leaves were read instead of four.",
        ),
      ],
    },
  ];
}

export function describe(s: CondState): string {
  const ask = s.ask === "start" ? "mi 로 시작" : s.ask === "end" ? "n 으로 끝남" : "5월";
  return `색인 ${listOf(s.list).join(" ")}. 묻는 것 ${ask}, 읽은 잎 ${leavesRead(s).length}, 얻은 것 ${hits(s).join(" ") || "없음"}${s.now === null ? "" : `, 지금 ${s.now}부터`}${s.stop === null ? "" : `, 멈춘 자리 ${s.stop}`}${s.done ? ", 끝" : ""}`;
}
