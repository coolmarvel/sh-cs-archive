// B-트리의 층 (DB-003). 층마다 한 페이지만 읽고 내려가며, 층이 하나 늘 때마다 담는 수가 수백 배가 된다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { byId, placeOf, tablePages } from "../pages-and-full-scan/orders";
import { customerOf, indexAfter, isLeaf, leavesOf, levelsOf, lowest, pathTo } from "./tree";

export const COUNT = 13;
export const TREE = indexAfter(COUNT);
export const TABLE_PAGES = tablePages(COUNT).length;
export const FOUND = 25;
export const ABSENT = 26;

/** PostgreSQL 19.0 에서 정수 100만 개의 색인을 지어 잰 층마다의 페이지 수 */
export const MEASURED = { root: 1, middle: 10, leaves: 2_733, rows: 1_000_000 } as const;
/** 한 페이지에 든 항목 수: 막 지은 정수 색인. 페이지의 끝을 적은 표시(high key)는 빼고 센다 */
export const PER_LEAF = 366;
export const PER_UPPER = 284;
/** 층의 수에 따라 담을 수 있는 줄 수 */
export const holds = (levels: number) => PER_LEAF * PER_UPPER ** (levels - 1);
/** 같은 수의 40글자 문자열로 지은 색인 */
export const LONG_KEY = { root: 1, middle: 87, leaves: 8_197 } as const;

export type LevelsState =
  | {
      view: "find";
      target: number;
      /** 읽은 색인 페이지 수 */
      steps: number;
      /** 잎에서 찾은 항목 */
      met: readonly number[];
      /** 표에서 읽은 줄 */
      got: readonly number[];
      verdict: "searching" | "found" | "missing";
    }
  | { view: "size"; shown: number; walk: boolean };

function find(ko: boolean): Frame<LevelsState>[] {
  const met = leavesOf(TREE)
    .flatMap((l) => l.orders)
    .filter((id) => customerOf(id) === FOUND);
  const step = (
    steps: number,
    entries: readonly number[],
    got: readonly number[],
    caption: string,
    verdict: "searching" | "found" = "searching",
  ): Frame<LevelsState> => ({
    state: { view: "find", target: FOUND, steps, met: entries, got, verdict },
    caption,
  });
  const at = placeOf(met[0]);
  return [
    step(
      0,
      [],
      [],
      ko
        ? "주문 열세 건의 색인입니다. 항목은 모두 맨 아래 다섯 페이지에 있습니다."
        : "An index over thirteen orders. All its entries are in the five pages at the bottom.",
    ),
    step(
      1,
      [],
      [],
      ko
        ? "맨 위에는 3부터와 25부터가 있습니다. 25번은 오른쪽 아래입니다."
        : "The top page says: from 3, and from 25. For 25 we go down on the right.",
    ),
    step(
      2,
      [],
      [],
      ko
        ? "여기서는 25부터, 28부터, 34부터입니다. 첫째 칸으로 내려갑니다."
        : "This one says: from 25, from 28, from 34. We go down from the first slot.",
    ),
    step(
      3,
      met,
      [],
      ko
        ? "맨 아래에 25번 항목이 둘 있습니다. 색인에서 읽은 페이지는 셋입니다."
        : "At the bottom are two entries for 25. Three index pages have been read.",
    ),
    step(
      3,
      met,
      met,
      ko
        ? `적힌 자리를 보고 표의 ${at.page}페이지와 ${placeOf(met[1]).page}페이지를 읽습니다. 모두 다섯입니다.`
        : `Their places lead to table pages ${at.page} and ${placeOf(met[1]).page}. That makes five in all.`,
      "found",
    ),
  ];
}

function missing(ko: boolean): Frame<LevelsState>[] {
  const said = ko
    ? [
        "이번에는 26번입니다. 있는지 없는지 아직 모릅니다.",
        "맨 위에서 오른쪽으로 갑니다. 26은 25 이상입니다.",
        "28보다 작으니 첫째 칸으로 내려갑니다.",
        "맨 아래에는 25번뿐입니다. 26번이 있다면 여기 있어야 합니다.",
        "없다고 답합니다. 있는 번호를 찾을 때처럼 색인 세 페이지입니다.",
      ]
    : [
        "This time it is 26. We do not know yet whether it exists.",
        "At the top we go right, because 26 is 25 or more.",
        "It is less than 28, so we go down from the first slot.",
        "At the bottom there is only 25. If 26 existed, it would have to be here.",
        "The answer is no. It took three index pages, the same as for a number that exists.",
      ];
  return said.map((caption, i) => ({
    state: {
      view: "find",
      target: ABSENT,
      steps: Math.min(i, 3),
      met: [],
      got: [],
      verdict: i === 4 ? "missing" : "searching",
    },
    caption,
  }));
}

function size(ko: boolean): Frame<LevelsState>[] {
  const said = ko
    ? [
        "정수 100만 개로 색인을 지어 보았습니다. 맨 위는 한 페이지입니다.",
        "그 아래는 10페이지입니다. 맨 위의 칸 열 개가 하나씩 가리킵니다.",
        "맨 아래 잎은 2,733페이지입니다. 한 페이지에 항목이 366개쯤 있습니다.",
        "잎의 항목 100만 개가 표의 100만 줄을 하나씩 가리킵니다.",
        "층마다 하나씩 골라 내려가니, 색인에서 읽는 것은 세 페이지입니다.",
      ]
    : [
        "We built an index over a million integers. The top is a single page.",
        "Below it are 10 pages. Each of the ten slots in the top page points to one.",
        "The leaves at the bottom are 2,733 pages, with about 366 entries on each.",
        "The million entries in the leaves point to the million rows of the table, one each.",
        "Going down, we pick one page per level, so only three index pages are read.",
      ];
  return said.map((caption, i) => ({
    state: { view: "size", shown: Math.min(i + 1, 4), walk: i === 4 },
    caption,
  }));
}

export function scenarios(locale: Locale): Scenario<LevelsState>[] {
  const ko = locale === "ko";
  return [
    { label: ko ? "25번 찾기" : "Finding 25", frames: find(ko) },
    { label: ko ? "없는 26번" : "26 is not there", frames: missing(ko) },
    { label: ko ? "100만 줄이면" : "A million rows", frames: size(ko) },
  ];
}

export function describe(s: LevelsState): string {
  if (s.view === "size") {
    const m = MEASURED;
    const parts = [
      `맨 위 ${m.root}페이지`,
      `가운데 ${m.middle}페이지`,
      `잎 ${m.leaves}페이지`,
      `표 ${m.rows}줄`,
    ];
    return `${parts.slice(0, s.shown).join(", ")}${s.walk ? ", 층마다 한 페이지를 읽음" : ""}`;
  }
  const read = pathTo(TREE, s.target).slice(0, s.steps);
  const names = read.map((p) =>
    isLeaf(p) ? `잎 ${p.orders.map(customerOf).join(" ")}` : `칸 ${p.kids.map(lowest).join(" ")}`,
  );
  const verdict = { searching: "찾는 중", found: "찾음", missing: "없음" }[s.verdict];
  return `${s.target}번 찾기, 읽은 색인 페이지 ${read.length}(${names.join(", ")}), 표에서 읽은 줄 ${s.got.map((id) => `#${id}`).join(" ") || "없음"}, ${verdict}`;
}

export const heightNow = () => levelsOf(TREE).length;
export const foundPlaces = (s: Extract<LevelsState, { view: "find" }>) =>
  s.got.map((id) => ({ id, customer: byId(id).customer, ...placeOf(id) }));
