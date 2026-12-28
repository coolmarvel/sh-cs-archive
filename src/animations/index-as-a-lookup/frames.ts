// 색인은 따로 적어 둔 찾아보기 (DB-003). 값과 자리를 값의 차례로 적어 두고, 자리를 보고 표의 그 페이지만 읽는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { ORDERS, byId, placeOf, placeText } from "../pages-and-full-scan/orders";

/** 앞에서 count 건까지의 색인: 손님 번호 차례, 같으면 들어온 차례로 늘어놓은 주문 번호 */
export const indexOf = (count: number): readonly number[] =>
  ORDERS.slice(0, count)
    .toSorted((a, b) => a.customer - b.customer || a.id - b.id)
    .map((o) => o.id);

/** 그 손님 번호가 들어갈 자리: 더 큰 번호가 처음 나오는 곳 */
export const seatOf = (entries: readonly number[], customer: number) => {
  const at = entries.findIndex((id) => byId(id).customer > customer);
  return at < 0 ? entries.length : at;
};

export interface LookupState {
  /** 색인의 항목들. 주문 번호로 적는다 */
  entries: readonly number[];
  /** 표에 들어 있는 줄 수 */
  rows: number;
  /** 찾는 손님 */
  target: number | null;
  /** 새로 들어온 주문 */
  fresh: number | null;
  /** 지금 보는 항목 */
  at: number | null;
  /** 찾는 손님이 맞는 항목. 표의 그 줄도 읽었다 */
  met: readonly number[];
  /** 찾는 손님보다 커서 멈춘 항목 */
  stop: number | null;
  /** 사이를 벌려 비운 자리: 몇째 앞인지와 그 자리의 손님 번호 */
  gap: { at: number; customer: number } | null;
  verdict: "searching" | "found" | "missing" | "adding" | "added";
}

/** 표에서 읽은 페이지 */
export const pagesRead = (s: LookupState) => [...new Set(s.met.map((id) => placeOf(id).page))];

const FULL = indexOf(12);
const BEFORE = indexOf(11);
export const FOUND = 25;
export const ABSENT = 26;
const FRESH = 12;

export function scenarios(locale: Locale): Scenario<LookupState>[] {
  const ko = locale === "ko";
  const base: LookupState = {
    entries: FULL,
    rows: 12,
    target: null,
    fresh: null,
    at: null,
    met: [],
    stop: null,
    gap: null,
    verdict: "searching",
  };
  const step = (part: Partial<LookupState>, caption: string): Frame<LookupState> => ({
    state: { ...base, ...part },
    caption,
  });
  const [first, second] = FULL.filter((id) => byId(id).customer === FOUND);
  const next = FULL[seatOf(FULL, FOUND)];
  const find = { target: FOUND };
  const add = { rows: 11, entries: BEFORE, fresh: FRESH, verdict: "adding" as const };
  const lost = { target: ABSENT };
  const seat = seatOf(BEFORE, byId(FRESH).customer);
  return [
    {
      label: ko ? "25번 찾기" : "Finding 25",
      frames: [
        step(
          find,
          ko
            ? "왼쪽 색인은 손님 번호 차례, 오른쪽 표는 들어온 차례입니다."
            : "The index on the left is in customer order, the table on the right in order of arrival.",
        ),
        step(
          { ...find, at: first },
          ko
            ? `색인에서 ${FOUND}번을 짚습니다. 옆에 자리 ${placeText(first)} 이 적혀 있습니다.`
            : `We point at ${FOUND} in the index. Beside it is a place, ${placeText(first)}.`,
        ),
        step(
          { ...find, at: first, met: [first] },
          ko
            ? "2페이지의 첫째 줄이라는 뜻입니다. 그 페이지만 읽어 #4 를 얻습니다."
            : "It means page 2, row 1. Only that page is read, and it gives order #4.",
        ),
        step(
          { ...find, at: second, met: [first, second] },
          ko
            ? `바로 아래도 ${FOUND}번입니다. 자리 ${placeText(second)} 로 가서 #11 을 얻습니다.`
            : `The next entry is ${FOUND} too. Its place, ${placeText(second)}, gives order #11.`,
        ),
        step(
          { ...find, met: [first, second], stop: next },
          ko
            ? `그 아래는 ${byId(next).customer}번입니다. 차례대로이니 ${FOUND}번은 더 없습니다.`
            : `Below it is ${byId(next).customer}. The index is in order, so there is no more ${FOUND}.`,
        ),
        step(
          { ...find, met: [first, second], verdict: "found" },
          ko
            ? "표에서는 두 페이지만 읽었습니다. 색인이 없으면 네 페이지입니다."
            : "Only two pages of the table were read. Without the index it takes all four.",
        ),
      ],
    },
    {
      label: ko ? "주문이 들어오면" : "A new order",
      frames: [
        step(
          add,
          ko
            ? "새 주문 #12 가 들어옵니다. 손님은 36번입니다."
            : "A new order, #12, comes in. The customer is 36.",
        ),
        step(
          { ...add, rows: 12 },
          ko
            ? "표에는 빈자리에 적습니다. 4페이지의 셋째 줄입니다."
            : "In the table it goes wherever there is room: page 4, row 3.",
        ),
        step(
          { ...add, rows: 12, gap: { at: seat, customer: 36 } },
          ko
            ? "색인에는 아무 데나 적을 수 없습니다. 34번과 40번 사이여야 합니다."
            : "In the index it cannot go just anywhere. It belongs between 34 and 40.",
        ),
        step(
          { ...add, rows: 12, entries: FULL, verdict: "added" },
          ko
            ? "그 자리에 36번과 (4,3) 을 적습니다. 한 줄에 두 곳을 썼습니다."
            : "There, 36 and (4,3) are written. One new row meant writing in two places.",
        ),
      ],
    },
    {
      label: ko ? "없는 26번" : "26 is not there",
      frames: [
        step(lost, ko ? "이번에는 26번 손님을 찾습니다." : "This time we look for customer 26."),
        step(
          { ...lost, gap: { at: seatOf(FULL, ABSENT), customer: ABSENT } },
          ko
            ? "26번이 있다면 25번 바로 다음 자리입니다."
            : "If there were a 26, it would sit right after 25.",
        ),
        step(
          { ...lost, stop: next },
          ko
            ? "그 자리에는 30번이 있습니다. 26번은 없습니다."
            : "In that place there is 30. So there is no 26.",
        ),
        step(
          { ...lost, verdict: "missing" },
          ko
            ? "표는 읽지도 않았습니다. 색인이 없으면 네 페이지를 읽어야 압니다."
            : "The table was not even read. Without the index, it takes four pages to know.",
        ),
      ],
    },
  ];
}

export function describe(s: LookupState): string {
  const list = s.entries.map((id) => `${byId(id).customer}${placeText(id)}`).join(" ");
  return `색인 ${list}. 표 ${s.rows}줄, 표에서 읽은 페이지 ${pagesRead(s).join(" ") || "없음"}${s.gap ? `, ${s.gap.customer} 의 자리 ${s.gap.at}` : ""}`;
}
