// 비용 숫자는 무엇을 더한 것일까 (DB-011): 통째로 읽기와 색인으로 한 줄 찾기의 비용을 더해 보고, 고를 줄이 늘 때 세 방법의 비용을 견준다.
// 단가는 PostgreSQL 19 의 기본값이다. 앞의 두 시나리오는 셈한 값이고 계획에 적힌 비용과 같다. 셋째의 비용은 19.0 이 낸 것이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const PRICE = {
  /** 차례로 읽는 페이지 하나 */
  page: 1,
  /** 띄엄띄엄 읽는 페이지 하나 */
  jump: 4,
  row: 0.01,
  entry: 0.005,
  check: 0.0025,
} as const;
export const PAGES = 11_364;
export const ROWS = 1_000_000;
/** 소수점 아래의 찌꺼기를 턴다 */
const exact = (n: number) => Math.round(n * 1e6) / 1e6;

/** 통째로 읽을 때 드는 것: 몇 개를, 하나에 얼마로 */
export const SCAN = [
  { id: "pages", count: PAGES, price: PRICE.page },
  { id: "rows", count: ROWS, price: PRICE.row },
  { id: "checks", count: ROWS, price: PRICE.check },
] as const;
export const costOf = (i: number) => exact(SCAN[i].count * SCAN[i].price);
export const scanCost = (parts: number) =>
  exact(SCAN.slice(0, parts).reduce((sum, _, i) => sum + costOf(i), 0));

/** 색인의 층. 뿌리와 가운데 층과 잎 */
export const LEVELS = 3;
/** 내려가며 견주는 횟수: 100만 개를 반씩 줄이면 스무 번이다. 거기에 지나는 페이지마다 쉰 번 몫을 더 친다 */
export const COMPARES = Math.ceil(Math.log2(ROWS));
export const PER_PAGE = 50;
export const LOOKUP = [
  { id: "descent", cost: exact((COMPARES + LEVELS * PER_PAGE) * PRICE.check) },
  { id: "leaf", cost: PRICE.jump },
  { id: "table", cost: PRICE.jump },
  { id: "row", cost: exact(PRICE.entry + PRICE.check + PRICE.row) },
] as const;
export const lookupCost = (parts: number) =>
  exact(LOOKUP.slice(0, parts).reduce((sum, part) => sum + part.cost, 0));

export const WAYS = ["each", "gather", "scan"] as const;
export type Way = (typeof WAYS)[number];
/** 손님 1번부터 n번까지의 주문을 고를 때 어림한 줄 수와 세 방법의 비용 */
export const PRICED = [
  { customers: 1, rows: 11, each: 48.62, gather: 47.62, scan: 23_864 },
  { customers: 1_000, rows: 9_149, each: 26_300.53, gather: 11_496.19, scan: 23_864 },
  { customers: 60_000, rows: 601_089, each: 58_707.48, gather: 26_268.48, scan: 23_864 },
] as const;
export const cheapest = (p: Record<Way, number>) =>
  WAYS.reduce((best, way) => (p[way] < p[best] ? way : best));

export interface ScanState {
  kind: "scan";
  /** 셈한 줄의 수 */
  parts: number;
  /** 합을 적었나 */
  sum: boolean;
}
export interface LookupState {
  kind: "lookup";
  parts: number;
}
export interface RaceState {
  kind: "race";
  shown: number | null;
}
export type CostState = ScanState | LookupState | RaceState;

export function describe(s: CostState): string {
  if (s.kind === "scan")
    return s.parts
      ? `${SCAN.slice(0, s.parts)
          .map((p, i) => `${p.count} ${p.id} x ${p.price} = ${costOf(i)}`)
          .join(", ")}${s.sum ? `, sum ${scanCost(s.parts)}` : ""}`
      : `${PAGES} pages, ${ROWS} rows`;
  if (s.kind === "lookup")
    return `${LOOKUP.slice(0, s.parts)
      .map((p) => `${p.id} ${p.cost}`)
      .concat(`sum ${lookupCost(s.parts)}`)
      .join(", ")}`;
  if (s.shown === null) return "full scan 23864";
  const p = PRICED[s.shown];
  return `customers 1 to ${p.customers}, ${p.rows} rows: ${WAYS.map((way) => `${way} ${p[way]}`).join(", ")}, cheapest ${cheapest(p)}`;
}

export function scenarios(locale: Locale): Scenario<CostState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const scan = (parts: number, sum: boolean, caption: string): Frame<CostState> => ({
    state: { kind: "scan", parts, sum },
    caption,
  });
  const scans = [
    scan(
      0,
      false,
      say(
        "주문 표를 통째로 읽는 비용을 셈합니다. 11,364페이지에 100만 줄이 있습니다.",
        "Let us price a full read of the orders table: 11,364 pages holding 1,000,000 rows.",
      ),
    ),
    scan(
      1,
      false,
      say(
        "이어서 읽는 페이지 하나가 1 입니다. 다른 값은 모두 이것에 견준 것입니다.",
        "One page read in sequence costs 1. Every other price is set against this one.",
      ),
    ),
    scan(
      2,
      false,
      say(
        "줄 하나를 다루는 값은 0.01 입니다. 100만 줄이면 10,000 입니다.",
        "Handling one row costs 0.01. For 1,000,000 rows that is 10,000.",
      ),
    ),
    scan(
      2,
      true,
      say(
        "둘을 더하면 21,364 입니다. 실행 계획에 적히는 비용이 바로 이 수입니다.",
        "Together they make 21,364. This is the very number printed in the plan.",
      ),
    ),
    scan(
      3,
      false,
      say(
        "조건이 하나 붙으면 줄마다 한 번씩 견줍니다. 0.0025 로 100만 번이면 2,500 입니다.",
        "With one condition, every row is checked once. At 0.0025 each, that adds 2,500.",
      ),
    ),
    scan(
      3,
      true,
      say(
        "모두 23,864 입니다. 몇 줄이 남든, 통째로 읽는 비용은 같습니다.",
        "The total is 23,864. However many rows remain, a full read costs the same.",
      ),
    ),
  ];

  const lookup = (parts: number, caption: string): Frame<CostState> => ({
    state: { kind: "lookup", parts },
    caption,
  });
  const lookups = [
    lookup(
      0,
      say(
        "번호로 주문 한 줄을 찾습니다. 세 층짜리 색인을 내려가 표의 페이지로 갑니다.",
        "Now we find one order by its number: down a three-level index, then to a page of the table.",
      ),
    ),
    lookup(
      1,
      say(
        "내려가며 견주고 층을 지나는 값이 0.425 입니다. 위의 두 층은 읽는 값을 치지 않습니다.",
        "Comparing on the way down costs 0.425. Reading the two upper levels is not charged.",
      ),
    ),
    lookup(
      2,
      say(
        "잎 페이지를 읽습니다. 이어지지 않은 곳의 페이지는 하나에 4 로 칩니다.",
        "Then the leaf page is read. A page that is not next in line is priced at 4.",
      ),
    ),
    lookup(
      3,
      say(
        "줄이 든 표의 페이지도 따로 떨어진 곳에 있으니 4 입니다.",
        "The table page with the row also sits somewhere else, so it is 4 again.",
      ),
    ),
    lookup(
      4,
      say(
        "줄 하나를 다루는 0.0175 를 더하면 8.4425 입니다. 계획에는 8.44 로 나옵니다.",
        "Add 0.0175 for handling one row, and it is 8.4425. The plan prints 8.44.",
      ),
    ),
  ];

  const race = (shown: number | null, caption: string): Frame<CostState> => ({
    state: { kind: "race", shown },
    caption,
  });
  const races = [
    race(
      null,
      say(
        "손님 번호로 주문을 고릅니다. 통째로 읽는 비용은 몇 줄을 고르든 23,864 입니다.",
        "We pick orders by customer number. A full read costs 23,864 however many rows we pick.",
      ),
    ),
    race(
      0,
      say(
        "손님 한 명, 11줄로 어림했습니다. 색인을 쓰는 두 길이 500배쯤 쌉니다.",
        "One customer, a guess of 11 rows. The two ways through the index are about 500 times cheaper.",
      ),
    ),
    race(
      1,
      say(
        "1,000명이면 9,149줄입니다. 하나씩 따라가는 길은 벌써 통째로 읽기보다 비쌉니다.",
        "For 1,000 customers it is 9,149 rows. Going one by one already costs more than a full read.",
      ),
    ),
    race(
      2,
      say(
        "6만 명이면 통째로 읽는 것이 가장 쌉니다. 데이터베이스는 가장 싼 길을 고릅니다.",
        "For 60,000 customers the full read is cheapest. The database picks whatever costs least.",
      ),
    ),
  ];

  return [
    { label: say("통째로 읽기", "A full read"), frames: scans },
    { label: say("색인으로 한 줄", "One row by index"), frames: lookups },
    { label: say("셋을 견주기", "Comparing three ways"), frames: races },
  ];
}
