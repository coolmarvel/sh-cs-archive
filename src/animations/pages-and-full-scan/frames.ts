// 표를 다 읽는다는 것 (DB-003). 색인이 없으면 표의 모든 페이지를 읽고, 읽는 단위는 줄이 아니라 페이지다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { placeOf, tablePages } from "./orders";

export const ROWS = 12;
export const TARGET = 25;
export const PAGES = tablePages(ROWS);

/** PostgreSQL 19.0 에서 잰 값: 줄 수와 표의 페이지 수 */
export const MEASURED = [
  { rows: 10_000, pages: 114 },
  { rows: 100_000, pages: 1_137 },
  { rows: 1_000_000, pages: 11_364 },
] as const;
export const ROWS_ON_A_PAGE = 88;
/** 100만 줄에서 손님 한 명의 주문 열두 줄이 든 페이지 */
export const NEEDED = 12;

export type ScanState =
  | {
      view: "scan";
      /** 읽은 페이지 수. 마지막으로 읽은 것이 지금 보는 페이지다 */
      read: number;
      found: readonly number[];
      done: boolean;
    }
  | {
      view: "unit";
      /** 지금 필요한 주문 */
      want: number | null;
      /** 메모리에 올라온 페이지 */
      loaded: readonly number[];
      /** 디스크에서 올라오는 중인 페이지 */
      loading: number | null;
      got: readonly number[];
    }
  | { view: "grow"; shown: number; needed: boolean };

export const foundAfter = (read: number) =>
  PAGES.slice(0, read)
    .flat()
    .filter((o) => o.customer === TARGET)
    .map((o) => o.id);

function scan(ko: boolean): Frame<ScanState>[] {
  const said = ko
    ? [
        `주문 열두 건이 네 페이지에 있습니다. ${TARGET}번 손님의 주문을 찾습니다.`,
        `1페이지를 읽고 세 줄을 견줍니다. ${TARGET}번 손님은 없습니다.`,
        "2페이지에서 #4 를 찾았습니다. 더 있을지 모르니 멈추지 못합니다.",
        "3페이지에는 없습니다. 없다는 것도 읽어 봐야 압니다.",
        "4페이지에서 #11 을 또 찾았습니다. 앞에서 멈췄다면 놓쳤을 줄입니다.",
        "두 줄을 찾으려고 네 페이지, 열두 줄을 모두 읽었습니다.",
      ]
    : [
        `Twelve orders sit on four pages. We want the orders of customer ${TARGET}.`,
        `Page 1 is read and its three rows are compared. None belongs to customer ${TARGET}.`,
        "Page 2 has order #4. There may be more, so the reading cannot stop here.",
        "Page 3 has none. The only way to know that was to read it.",
        "Page 4 has order #11. Stopping earlier would have missed it.",
        "To find two rows, all four pages and all twelve rows were read.",
      ];
  return said.map((caption, i) => {
    const read = Math.min(i, PAGES.length);
    return {
      state: { view: "scan", read, found: foundAfter(read), done: i > PAGES.length },
      caption,
    };
  });
}

function unit(ko: boolean): Frame<ScanState>[] {
  const step = (
    want: number | null,
    loaded: readonly number[],
    loading: number | null,
    got: readonly number[],
    caption: string,
  ): Frame<ScanState> => ({ state: { view: "unit", want, loaded, loading, got }, caption });
  const [a, b, c] = [5, 6, 12];
  const [pa, pc] = [placeOf(a).page, placeOf(c).page];
  return [
    step(
      a,
      [],
      null,
      [],
      ko
        ? "표는 디스크에 있습니다. #5 한 줄만 필요하고, 자리는 안다고 칩시다."
        : "The table is on disk. Only row #5 is needed, and suppose we know where it is.",
    ),
    step(
      a,
      [pa],
      pa,
      [],
      ko
        ? `한 줄만 꺼낼 수는 없습니다. 그 줄이 든 ${pa}페이지가 통째로 올라옵니다.`
        : `A single row cannot be fetched. The whole of page ${pa}, which holds it, comes up.`,
    ),
    step(
      a,
      [pa],
      null,
      [a],
      ko
        ? "메모리에 올라온 페이지에서 #5 를 꺼냅니다. 읽은 페이지는 하나입니다."
        : "Row #5 is picked from the page in memory. One page has been read.",
    ),
    step(
      b,
      [pa],
      null,
      [a, b],
      ko
        ? "다음은 #6 입니다. 같은 페이지에 있으니 디스크에 가지 않습니다."
        : "Next is #6. It is on the same page, so there is no trip to the disk.",
    ),
    step(
      c,
      [pa, pc],
      pc,
      [a, b],
      ko
        ? `#12 는 ${pc}페이지에 있습니다. 한 줄 때문에 한 페이지를 또 읽습니다.`
        : `#12 is on page ${pc}. For this one row, one more page is read.`,
    ),
    step(
      null,
      [pa, pc],
      null,
      [a, b, c],
      ko
        ? "세 줄을 얻는 데 두 페이지를 읽었습니다. 비용은 페이지로 셉니다."
        : "Three rows took two pages. The cost is counted in pages.",
    ),
  ];
}

function grow(ko: boolean): Frame<ScanState>[] {
  const said = ko
    ? [
        `실제 표를 재어 보았습니다. 1만 줄은 ${MEASURED[0].pages}페이지에 들어 있습니다.`,
        "줄이 열 배가 되면 읽을 페이지도 열 배쯤 됩니다.",
        "100만 줄이면 11,364페이지, 89MB 입니다.",
        "그런데 필요한 것은 한 손님의 열두 줄, 많아야 12페이지입니다.",
      ]
    : [
        `Here is a real table, measured. 10,000 rows fill ${MEASURED[0].pages} pages.`,
        "With ten times the rows, there are about ten times as many pages to read.",
        "A million rows make 11,364 pages, or 89 MB.",
        "Yet all that is needed is one customer's twelve rows, 12 pages at most.",
      ];
  return said.map((caption, i) => ({
    state: { view: "grow", shown: Math.min(i + 1, MEASURED.length), needed: i >= MEASURED.length },
    caption,
  }));
}

export function scenarios(locale: Locale): Scenario<ScanState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "모두 읽기" : "Reading it all", frames: scan(ko) },
    { label: ko ? "페이지 단위" : "A page at a time", frames: unit(ko) },
    { label: ko ? "줄이 늘면" : "As rows grow", frames: grow(ko) },
  ];
}

export function describe(s: ScanState): string {
  if (s.view === "scan") return `읽은 페이지 ${s.read}, 찾은 주문 ${s.found.join(" ") || "없음"}`;
  if (s.view === "unit")
    return `필요한 주문 ${s.want ?? "없음"}, 메모리의 페이지 ${s.loaded.join(" ") || "없음"}, 얻은 주문 ${s.got.join(" ") || "없음"}`;
  return `${MEASURED.slice(0, s.shown)
    .map((m) => `${m.rows}줄 ${m.pages}페이지`)
    .join(", ")}${s.needed ? `, 필요한 페이지 ${NEEDED}` : ""}`;
}
