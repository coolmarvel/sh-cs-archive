// 범위와 차례 (DB-003). 한 번 내려간 다음에는 잎을 따라 옆으로 읽고, 이미 차례대로라 정렬하지 않는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { ORDERS, tablePages } from "../pages-and-full-scan/orders";
import { TREE, COUNT } from "../b-tree-levels/frames";
import { customerOf, leavesOf, levelsOf, pathTo } from "../b-tree-levels/tree";

export const FROM = 18;
export const TO = 28;
export const TOP = 4;
export const LEAVES = leavesOf(TREE);
export const ENTRIES = LEAVES.flatMap((l) => l.orders);
export const PAGES = tablePages(COUNT);

export type RangeState =
  | {
      view: "walk";
      ask: "range" | "top";
      /** 읽은 색인 페이지 */
      read: readonly string[];
      met: readonly number[];
      /** 범위를 벗어나 멈춘 항목 */
      stop: number | null;
      done: boolean;
    }
  | {
      view: "scan";
      /** 읽은 표의 페이지 수 */
      read: number;
      picked: readonly number[];
      done: boolean;
    };

/** 범위를 읽는 차례: 내려가는 길, 그다음 잎마다 */
export function rangeWalk(from: number, to: number) {
  const down = pathTo(TREE, from).map((p) => p.id);
  const start = LEAVES.findIndex((l) => l.id === down[down.length - 1]);
  const steps: { read: string[]; met: number[]; stop: number | null }[] = [];
  let read = [...down];
  let met: number[] = [];
  for (let i = start; i < LEAVES.length; i++) {
    if (i > start) read = [...read, LEAVES[i].id];
    const inside = LEAVES[i].orders.filter((o) => customerOf(o) >= from && customerOf(o) <= to);
    const past = LEAVES[i].orders.find((o) => customerOf(o) > to) ?? null;
    met = [...met, ...inside];
    steps.push({ read, met, stop: past });
    if (past !== null) break;
  }
  return steps;
}

/** 큰 것부터 count 개를 읽는 차례: 맨 오른쪽 잎에서 왼쪽으로 */
export function topWalk(count: number) {
  const steps: { read: string[]; met: number[]; stop: null }[] = [];
  let read = levelsOf(TREE).map((l) => l[l.length - 1].id);
  let met: number[] = [];
  for (let i = LEAVES.length - 1; i >= 0 && met.length < count; i--) {
    if (i < LEAVES.length - 1) read = [...read, LEAVES[i].id];
    met = [...met, ...[...LEAVES[i].orders].reverse()].slice(0, count);
    steps.push({ read, met, stop: null });
  }
  return steps;
}

/** 표에서 큰 것부터 count 개 */
export const topOfTable = (count: number) =>
  ORDERS.slice(0, COUNT)
    .toSorted((a, b) => b.customer - a.customer || b.id - a.id)
    .slice(0, count)
    .map((o) => o.id);

export function scenarios(locale: Locale): Scenario<RangeState>[] {
  const ko = locale === "ko";
  const walk = (
    ask: "range" | "top",
    said: readonly string[],
    steps: readonly { read: string[]; met: number[]; stop: number | null }[],
  ): Frame<RangeState>[] => {
    const last = steps[steps.length - 1];
    const states = [{ read: [], met: [], stop: null }, ...steps, { ...last, stop: null }];
    return said.map((caption, i) => ({
      state: { view: "walk", ask, ...states[i], done: i === said.length - 1 },
      caption,
    }));
  };
  const scan = (
    ko
      ? [
          "같은 넷을 색인 없이 찾아 봅니다. 표는 들어온 차례입니다.",
          "다섯 페이지를 모두 읽습니다. 마지막 줄이 가장 클지도 모릅니다.",
          "다 읽은 뒤에야 큰 것부터 넷을 골라 차례대로 놓습니다.",
          "넷을 얻으려고 열세 줄을 모두 읽었습니다.",
        ]
      : [
          "We look for the same four without an index. The table is in order of arrival.",
          "All five pages are read, since the last row might be the largest.",
          "Only after reading everything can the four largest be picked and put in order.",
          "To get four rows, all thirteen were read.",
        ]
  ).map((caption, i): Frame<RangeState> => ({
    state: {
      view: "scan",
      read: i === 0 ? 0 : PAGES.length,
      picked: i < 2 ? [] : topOfTable(TOP),
      done: i === 3,
    },
    caption,
  }));
  return [
    {
      label: ko ? "18번부터 28번" : "From 18 to 28",
      frames: walk(
        "range",
        ko
          ? [
              "18번부터 28번까지의 주문을 찾습니다. 먼저 18번을 찾아 내려갑니다.",
              "세 페이지를 읽고 18번이 있는 잎에 왔습니다. 18과 21이 범위 안입니다.",
              "옆 잎으로 갑니다. 위로 다시 올라가지 않습니다. 25가 둘입니다.",
              "또 옆 잎입니다. 28을 얻고, 30은 28보다 크니 멈춥니다.",
              "주문 다섯 건을 찾는 데 색인 다섯 페이지를 읽었습니다.",
            ]
          : [
              "We want the orders of customers 18 to 28. First we go down looking for 18.",
              "Three pages later we are at the leaf that holds 18. Both 18 and 21 are in range.",
              "We step to the next leaf, without going back up. It has two entries for 25.",
              "One more leaf. It gives 28, and 30 is past 28, so we stop.",
              "Finding five orders took reading five index pages.",
            ],
        rangeWalk(FROM, TO),
      ),
    },
    {
      label: ko ? "큰 번호부터 넷" : "The top four",
      frames: walk(
        "top",
        ko
          ? [
              "이번에는 번호가 큰 손님의 주문부터 넷이 필요합니다.",
              "맨 오른쪽 잎으로 내려갑니다. 끝에서부터 40, 36, 34 입니다.",
              "하나가 모자라 왼쪽 잎으로 갑니다. 30을 얻어 넷이 되었습니다.",
              "바로 멈춥니다. 네 페이지를 읽었고, 정렬은 하지 않았습니다.",
            ]
          : [
              "This time we want four orders, starting from the largest customer number.",
              "We go down to the rightmost leaf. From the end it reads 40, 36, 34.",
              "We are one short, so we step to the leaf on the left. With 30, that makes four.",
              "We stop right there. Four pages were read, and nothing was sorted.",
            ],
        topWalk(TOP),
      ),
    },
    { label: ko ? "색인이 없으면" : "Without an index", frames: scan },
  ];
}

export function describe(s: RangeState): string {
  const list = (ids: readonly number[]) => ids.map(customerOf).join(" ") || "없음";
  if (s.view === "scan")
    return `표에서 읽은 페이지 ${s.read}, 고른 번호 ${list(s.picked)}${s.done ? ", 끝" : ""}`;
  return `${s.ask === "range" ? `${FROM} ~ ${TO}` : `큰 것부터 ${TOP}`}, 읽은 색인 페이지 ${s.read.length}, 얻은 번호 ${list(s.met)}${s.stop ? `, ${customerOf(s.stop)} 에서 멈춤` : ""}${s.done ? ", 끝" : ""}`;
}
