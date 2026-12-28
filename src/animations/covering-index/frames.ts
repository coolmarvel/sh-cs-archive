// 덮는 색인 (DB-003). 물은 열이 모두 색인에 있으면 표에 가지 않고 답한다.
// PostgreSQL 은 색인만 보고는 그 줄이 지금 보이는지 몰라서, 페이지마다의 '모두에게 보임' 표시를 함께 본다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { indexOf } from "../index-as-a-lookup/frames";
import { byId, placeOf } from "../pages-and-full-scan/orders";

/** 주문마다의 금액. 주문 번호 차례 */
const AMOUNTS = [200, 700, 400, 300, 600, 100, 900, 200, 800, 400, 500, 600] as const;
export const amountOf = (id: number) => AMOUNTS[id - 1];

export const COUNT = AMOUNTS.length;
export const TABLE_PAGES = 4;
export const WANTED = 25;
export const ENTRIES = indexOf(COUNT);
export const MATCHES = ENTRIES.filter((id) => byId(id).customer === WANTED);

export interface CoverState {
  /** 색인에 금액도 적혀 있나 */
  wide: boolean;
  /** 페이지마다 '모두에게 보임' 표시가 있나. 표시를 그리지 않는 장면이면 null */
  flags: readonly boolean[] | null;
  /** 지금 보는 항목 */
  at: number | null;
  /** 금액을 얻은 항목과 얻은 곳 */
  taken: readonly { id: number; from: "index" | "table" }[];
  /** 표에서 읽은 페이지 */
  read: readonly number[];
  /** 지금 읽는 표의 페이지 */
  reading: number | null;
  /** 보여도 되는 줄인지 표에 가서 확인한 항목 */
  checked: number | null;
  /** 표시를 새로 붙인 페이지 */
  cleaned: number | null;
  done: boolean;
}

export const sum = (s: CoverState) => s.taken.reduce((n, t) => n + amountOf(t.id), 0);

export function scenarios(locale: Locale): Scenario<CoverState>[] {
  const ko = locale === "ko";
  const [a, b] = MATCHES;
  const pageA = placeOf(a).page;
  const pageB = placeOf(b).page;
  const base: CoverState = {
    wide: false,
    flags: null,
    at: null,
    taken: [],
    read: [],
    reading: null,
    checked: null,
    cleaned: null,
    done: false,
  };
  const step = (part: Partial<CoverState>, caption: string): Frame<CoverState> => ({
    state: { ...base, ...part },
    caption,
  });
  const both = (from: "index" | "table") => [
    { id: a, from },
    { id: b, from },
  ];
  const wide = { wide: true };
  const flags = Array.from({ length: TABLE_PAGES }, (_, i) => i + 1 !== pageB);
  const flagged = { wide: true, flags };
  const total = amountOf(a) + amountOf(b);
  return [
    {
      label: ko ? "자리만 있으면" : "Places only",
      frames: [
        step(
          {},
          ko
            ? "25번 손님의 금액을 더하려 합니다. 색인에는 번호와 자리만 있습니다."
            : "We want the total amount for customer 25. The index has numbers and places only.",
        ),
        step(
          { at: a },
          ko
            ? "25번을 짚었지만 금액은 적혀 있지 않습니다. 표로 가야 합니다."
            : "We point at 25, but there is no amount here. We have to go to the table.",
        ),
        step(
          { at: a, reading: pageA, read: [pageA], taken: [{ id: a, from: "table" }] },
          ko
            ? `표의 ${pageA}페이지를 읽어 ${amountOf(a)} 을 얻습니다.`
            : `Page ${pageA} of the table is read, and it gives ${amountOf(a)}.`,
        ),
        step(
          { at: b, reading: pageB, read: [pageA, pageB], taken: both("table") },
          ko
            ? `다음 항목도 표로 갑니다. ${pageB}페이지에서 ${amountOf(b)} 을 얻습니다.`
            : `The next entry sends us to the table too. Page ${pageB} gives ${amountOf(b)}.`,
        ),
        step(
          { read: [pageA, pageB], taken: both("table"), done: true },
          ko
            ? `합은 ${total} 입니다. 금액 둘을 얻으려고 표를 두 페이지 읽었습니다.`
            : `The total is ${total}. Two amounts took two pages of the table.`,
        ),
      ],
    },
    {
      label: ko ? "금액까지 있으면" : "With the amount",
      frames: [
        step(
          wide,
          ko
            ? "이번에는 색인에 금액도 적어 두었습니다. 차례는 그대로 손님 번호입니다."
            : "This time the index holds the amount too. The order is still by customer.",
        ),
        step(
          { ...wide, at: a, taken: [{ id: a, from: "index" }] },
          ko
            ? `25번의 첫 항목에 ${amountOf(a)} 이 적혀 있습니다. 표에 갈 까닭이 없습니다.`
            : `The first entry for 25 says ${amountOf(a)}. There is no reason to visit the table.`,
        ),
        step(
          { ...wide, at: b, taken: both("index") },
          ko
            ? `둘째 항목에는 ${amountOf(b)} 이 적혀 있습니다.`
            : `The second entry says ${amountOf(b)}.`,
        ),
        step(
          { ...wide, taken: both("index"), done: true },
          ko
            ? `합은 똑같이 ${total} 입니다. 표는 한 페이지도 읽지 않았습니다.`
            : `The total is ${total}, the same as before. Not one page of the table was read.`,
        ),
      ],
    },
    {
      label: ko ? "방금 고쳤다면" : "Just changed",
      frames: [
        step(
          flagged,
          ko
            ? `PostgreSQL 은 모두에게 보이는 페이지에 표시를 해 둡니다. 방금 고친 ${pageB}페이지에는 없습니다.`
            : `PostgreSQL marks the pages everyone can see. Page ${pageB} was just changed: no mark.`,
        ),
        step(
          { ...flagged, at: a, taken: [{ id: a, from: "index" }] },
          ko
            ? `첫 항목은 ${pageA}페이지의 줄입니다. 표시가 있으니 색인의 ${amountOf(a)} 을 그대로 씁니다.`
            : `The first entry is a row on page ${pageA}. It is marked, so ${amountOf(a)} is used as it is.`,
        ),
        step(
          { ...flagged, at: b, taken: [{ id: a, from: "index" }] },
          ko
            ? `둘째 항목은 ${pageB}페이지입니다. 표시가 없어 이 줄이 보여도 되는지 모릅니다.`
            : `The second entry is on page ${pageB}. With no mark, we cannot tell if we may see the row.`,
        ),
        step(
          {
            ...flagged,
            at: b,
            reading: pageB,
            read: [pageB],
            checked: b,
            taken: both("index"),
          },
          ko
            ? `표의 ${pageB}페이지에서 보여도 되는 줄인지 확인하고, 색인의 ${amountOf(b)} 을 씁니다.`
            : `We check on page ${pageB} of the table that we may see the row, and use the ${amountOf(b)} from the index.`,
        ),
        step(
          {
            ...flagged,
            flags: flags.map(() => true),
            cleaned: pageB,
            read: [pageB],
            checked: b,
            taken: both("index"),
            done: true,
          },
          ko
            ? `나중에 VACUUM 이 표시를 붙입니다. ${pageB}페이지가 또 바뀔 때까지는 표에 가지 않습니다.`
            : `Later, VACUUM puts the mark back. Until page ${pageB} changes again, the table is not visited.`,
        ),
      ],
    },
  ];
}

export function describe(s: CoverState): string {
  const got = s.taken.map(
    (t) =>
      `#${t.id} ${amountOf(t.id)}(${t.from === "table" ? "표" : t.id === s.checked ? "색인, 표에서 확인" : "색인"})`,
  );
  return `색인에 ${s.wide ? "번호, 금액, 자리" : "번호, 자리"}. ${s.at ? `지금 #${s.at}, ` : ""}얻은 금액 ${got.join(" ") || "없음"}, 합 ${sum(s)}, 표에서 읽은 페이지 ${s.read.join(" ") || "없음"}${s.flags ? `, 표시 ${s.flags.map((f) => (f ? "있음" : "없음")).join(" ")}` : ""}${s.done ? ", 끝" : ""}`;
}
