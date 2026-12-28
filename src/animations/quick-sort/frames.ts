// 퀵 정렬 (DSA-005). 가를 때마다 기준 한 장이 제자리에 앉는다. 남은 무리를 같은 방법으로 다시 가른다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { cardsOf, nameOf, type Card } from "../insertion-sort/cards";
import type { Group } from "../quick-partition/frames";
import { lastOne, quickSort, settled, type PivotRule } from "./sort";

export const SIX = [7, 2, 9, 4, 1, 5] as const;
export const SEVEN = [6, 3, 7, 1, 5, 2, 4] as const;

/** 층으로 볼 때의 한 줄. 그 층까지 가른 뒤의 모습이다 */
export interface LayerRow {
  line: readonly Card[];
  groups: readonly Group[];
  /** 이 층에서 기준과 견준 횟수. 처음 줄에는 없다 */
  compares: number | null;
}

export type QuickState =
  | {
      view: "row";
      line: readonly Card[];
      groups: readonly Group[];
      /** 방금 앉은 기준 */
      sat: string | null;
      count: number | null;
      /** 차례가 뒤집힌 카드들 */
      turned: readonly string[];
    }
  | { view: "layers"; rows: readonly LayerRow[]; total: number; sum: string | null };

/** 깊이마다 한 줄씩: 같은 깊이의 무리를 모두 가른 뒤의 모습 */
export function layersOf(cards: readonly Card[], rule: PivotRule = lastOne): LayerRow[] {
  const { steps } = quickSort(cards, rule);
  const n = cards.length;
  const first = rule(cards, 0, n);
  const deepest = Math.max(0, ...steps.map((s) => s.depth));
  const rows: LayerRow[] = [
    {
      line: cards,
      groups: cards.map((_, i): Group => (i === first ? "pivot" : "rest")),
      compares: null,
    },
  ];
  for (let depth = 0; depth <= deepest; depth++) {
    const here = steps.filter((s) => s.depth === depth);
    const line = [...rows[depth].line];
    const groups = rows[depth].groups.map((g): Group => (g === "home" ? "home" : "rest"));
    for (const s of here)
      for (let i = s.from; i < s.to; i++) {
        line[i] = s.line[i];
        const size = i < s.at ? s.at - s.from : s.to - 1 - s.at;
        groups[i] = i === s.at || size === 1 ? "home" : i < s.at ? "small" : "large";
      }
    rows.push({ line, groups, compares: here.reduce((sum, s) => sum + s.compares, 0) });
  }
  if (rows.some((r) => r.line.length !== n)) throw new Error("층마다 카드 수가 같아야 한다");
  return rows;
}

export function scenarios(locale: Locale): Scenario<QuickState>[] {
  const ko = locale === "ko";
  const row = (
    line: readonly Card[],
    groups: readonly Group[],
    caption: string,
    s: { sat?: string; count?: number; turned?: readonly string[] } = {},
  ): Frame<QuickState> => ({
    state: {
      view: "row",
      line,
      groups,
      sat: s.sat ?? null,
      count: s.count ?? null,
      turned: s.turned ?? [],
    },
    caption,
  });
  const six = cardsOf(SIX);
  const run = quickSort(six);
  /** k 번째 무리를 가른 뒤의 모습 */
  const after = (k: number, caption: string) => {
    const s = run.steps[k];
    const done = settled(run.steps, k, six.length);
    const groups = s.line.map((_, i): Group =>
      done[i] ? "home" : i < s.from || i >= s.to ? "rest" : i < s.at ? "small" : "large",
    );
    const count = run.steps.slice(0, k + 1).reduce((sum, x) => sum + x.compares, 0);
    return row(s.line, groups, caption, { sat: s.pivot, count });
  };

  const seven = cardsOf(SEVEN);
  const layers = layersOf(seven);
  const show = (k: number, caption: string, sum: string | null = null): Frame<QuickState> => ({
    state: { view: "layers", rows: layers.slice(0, k), total: layers.length, sum },
    caption,
  });

  const [a, one, b]: Card[] = [
    { id: "2a", key: 2, label: "2A" },
    { id: "one", key: 1 },
    { id: "2b", key: 2, label: "2B" },
  ];
  return [
    {
      label: ko ? "앉는 차례" : "Taking seats",
      frames: [
        row(
          six,
          six.map((_, i): Group => (i === six.length - 1 ? "pivot" : "rest")),
          ko
            ? "여섯 장입니다. 무리마다 맨 끝의 카드를 기준으로 삼습니다. 처음 기준은 5 입니다."
            : "Six cards. In every group, the last card is the pivot. The first pivot is the 5.",
          { count: 0 },
        ),
        after(
          0,
          ko
            ? "가르고 나니 5 가 제자리에 앉았습니다. 이 카드는 이제 움직이지 않습니다."
            : "After the split, the 5 is in its place. That card will not move again.",
        ),
        after(
          1,
          ko
            ? "왼쪽 무리의 기준은 1 입니다. 더 작은 것이 없으니 1 이 맨 앞에 앉습니다."
            : "In the left group the pivot is 1. Nothing is smaller, so the 1 sits down at the very front.",
        ),
        after(
          2,
          ko
            ? "남은 4 와 2 는 2 로 가릅니다. 혼자 남은 4 도 이미 제자리입니다."
            : "The 4 and the 2 are split by the 2. The 4 is left on its own, so it is in place as well.",
        ),
        after(
          3,
          ko
            ? "오른쪽 무리는 7 로 가릅니다. 9 도 혼자 남아 여섯 장이 모두 앉았습니다."
            : "The right group is split by the 7. The 9 is left on its own, and all six are seated.",
        ),
      ],
    },
    {
      label: ko ? "층으로 보기" : "Layer by layer",
      frames: [
        show(
          1,
          ko
            ? "일곱 장입니다. 맨 끝의 4 는 마침 한가운데 값입니다."
            : "Seven cards. The last one, the 4, happens to be the middle value.",
        ),
        show(
          2,
          ko
            ? "여섯 장을 4 와 한 번씩 견줘 세 장과 세 장으로 갈랐습니다."
            : "The other six are compared with 4 once each and split into three and three.",
        ),
        show(
          3,
          ko
            ? "두 무리를 2 와 6 으로 가릅니다. 두 번씩, 모두 네 번 견줍니다."
            : "The two groups are split by 2 and by 6. Two comparisons each make four.",
        ),
        show(
          3,
          ko
            ? "한 장짜리만 남아 끝났습니다. 합치는 일 없이 이대로 정렬된 줄입니다."
            : "Only single cards are left, so we are done. No merging is needed: this is the sorted line.",
          `${layers
            .slice(1)
            .map((r) => r.compares)
            .join(" + ")} = ${layers.reduce((sum, r) => sum + (r.compares ?? 0), 0)}`,
        ),
      ],
    },
    {
      label: ko ? "같은 값의 차례" : "Equal cards",
      frames: [
        row(
          [a, one, b],
          ["rest", "rest", "pivot"],
          ko
            ? "2 가 두 장 있습니다. 앞에 있는 것이 2A, 맨 끝에서 기준이 된 것이 2B 입니다."
            : "There are two 2s. The one in front is 2A. The one at the end, our pivot, is 2B.",
        ),
        row(
          [one, a, b],
          ["small", "notless", "pivot"],
          ko
            ? "2A 는 2B 보다 작지 않으니 두고, 작은 1 을 앞으로 보냅니다."
            : "2A is not smaller than 2B, so it stays. The 1 is smaller and goes to the front.",
        ),
        row(
          [one, b, a],
          ["home", "home", "home"],
          ko
            ? "기준 2B 가 2A 와 자리를 맞바꾸며 제자리에 앉습니다."
            : "The pivot 2B swaps places with 2A and sits down in its place.",
          { sat: b.id },
        ),
        row(
          [one, b, a],
          ["home", "home", "home"],
          ko
            ? "정렬은 됐지만 2B 가 2A 앞에 섰습니다. 이 정렬은 안정 정렬이 아닙니다."
            : "The line is sorted, but 2B now stands in front of 2A. This sort is not stable.",
          { turned: [b.id, a.id] },
        ),
      ],
    },
  ];
}

export function describe(s: QuickState): string {
  const one = (line: readonly Card[], groups: readonly Group[]) =>
    line.map((c, i) => `${nameOf(c)} ${groups[i]}`).join(", ");
  if (s.view === "layers")
    return `${s.rows.map((r) => `${one(r.line, r.groups)}${r.compares === null ? "" : ` (${r.compares} compared)`}`).join(" / ")}${s.sum ? `, ${s.sum}` : ""}`;
  const count = s.count === null ? "" : `, ${s.count} compared`;
  return `${one(s.line, s.groups)}${count}${s.turned.length ? ", order of equals turned around" : ""}`;
}
