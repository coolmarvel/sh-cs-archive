// 이웃과 구간 (DSA-009). 없는 값을 찾아 내려온 길에 양쪽의 가장 가까운 값이 있고, 구간 밖의 쪽은 통째로 건너뛴다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { TREE } from "../bst-find-and-insert/frames";
import { inOrder, spotsOf, type Node, type Spot } from "../bst-find-and-insert/tree";

export const ASK = 45;
export const RANGE = [35, 65] as const;

export interface NearState {
  kind: "near" | "range";
  spots: readonly Spot[];
  at: string | null;
  seen: readonly string[];
  /** 지금까지의 후보: 작은 쪽에서 가장 큰 것, 큰 쪽에서 가장 작은 것 */
  below: number | null;
  above: number | null;
  /** 구간에서 찾은 값 */
  out: readonly number[];
  /** 보지 않고 건너뛴 노드 */
  skipped: readonly string[];
  done: boolean;
}

/** 견줄 때마다의 두 후보 */
export function neighbors(t: Node, x: number) {
  const steps: { at: string; below: number | null; above: number | null }[] = [];
  let below: number | null = null;
  let above: number | null = null;
  for (let n: Node | null = t; n;) {
    if (n.key <= x) below = n.key;
    if (n.key >= x) above = n.key;
    steps.push({ at: n.id, below, above });
    if (n.key === x) break;
    n = x < n.key ? n.left : n.right;
  }
  return steps;
}

/** 구간 [lo, hi] 를 차례로 적으며 들른 노드 */
export function range(t: Node, lo: number, hi: number) {
  const out: number[] = [];
  const visited: string[] = [];
  const walk = (n: Node | null) => {
    if (!n) return;
    visited.push(n.id);
    if (n.key > lo) walk(n.left);
    if (n.key >= lo && n.key <= hi) out.push(n.key);
    if (n.key < hi) walk(n.right);
  };
  walk(t);
  return {
    out,
    visited,
    skipped: inOrder(t)
      .filter((n) => !visited.includes(n.id))
      .map((n) => n.id),
  };
}

export function scenarios(locale: Locale): Scenario<NearState>[] {
  const ko = locale === "ko";
  const base: NearState = {
    kind: "near",
    spots: spotsOf(TREE),
    at: null,
    seen: [],
    below: null,
    above: null,
    out: [],
    skipped: [],
    done: false,
  };
  const steps = neighbors(TREE, ASK);
  const near = (n: number, caption: string, done = false): Frame<NearState> => ({
    state: {
      ...base,
      ...(n ? steps[n - 1] : {}),
      at: n && !done ? steps[n - 1].at : null,
      seen: steps.slice(0, n).map((s) => s.at),
      done,
    },
    caption,
  });
  const inRange = (s: Partial<NearState>, caption: string): Frame<NearState> => ({
    state: { ...base, kind: "range", ...s },
    caption,
  });
  return [
    {
      label: ko ? "45 의 이웃" : "Neighbors of 45",
      frames: [
        near(
          0,
          ko
            ? "45 는 이 나무에 없습니다. 45 보다 작은 쪽과 큰 쪽에서 가장 가까운 값을 찾습니다."
            : "45 is not in this tree. We want the closest value below it and the closest one above.",
        ),
        near(
          1,
          ko
            ? "50 은 45 보다 큽니다. 큰 쪽의 후보로 적고 왼쪽으로 갑니다."
            : "50 is greater than 45. Note it as the candidate above, and go left.",
        ),
        near(
          2,
          ko
            ? "30 은 45 보다 작습니다. 작은 쪽의 후보로 적고 오른쪽으로 갑니다."
            : "30 is less than 45. Note it as the candidate below, and go right.",
        ),
        near(
          3,
          ko
            ? "40 도 작은데 30 보다 가깝습니다. 작은 쪽의 후보를 40 으로 바꿉니다."
            : "40 is less too, and closer than 30. It takes over as the candidate below.",
        ),
        near(
          3,
          ko
            ? "더 갈 곳이 없습니다. 45 의 이웃은 40 과 50 입니다. 둘 다 지나온 길에 있었습니다."
            : "There is nowhere left to go. The neighbors are 40 and 50, both met on the way down.",
          true,
        ),
      ],
    },
    {
      label: ko ? "35 부터 65 까지" : "From 35 to 65",
      frames: [
        inRange(
          {},
          ko
            ? "35 이상 65 이하인 값을 작은 것부터 모두 찾습니다."
            : "We want every value from 35 to 65, smallest first.",
        ),
        inRange(
          { at: "n50", seen: ["n50"] },
          ko
            ? "50 은 구간 안입니다. 양쪽 모두에 답이 있을 수 있으니 왼쪽부터 봅니다."
            : "50 is inside. There may be more on both sides, so we begin with the left.",
        ),
        inRange(
          { at: "n30", seen: ["n50", "n30"], skipped: ["n20"] },
          ko
            ? "30 은 35 보다 작습니다. 30 의 왼쪽은 더 작으니 건너뛰고 오른쪽만 봅니다."
            : "30 is below 35. Its left is smaller still, so skip that and look only to the right.",
        ),
        inRange(
          { at: "n40", seen: ["n50", "n30", "n40"], skipped: ["n20"], out: [40, 50] },
          ko
            ? "40 은 구간 안이라 적습니다. 50 의 왼쪽이 끝났으니 50 도 적습니다."
            : "40 is inside, so write it down. That completes the left of 50, so 50 is next.",
        ),
        inRange(
          { at: "n70", seen: ["n50", "n30", "n40", "n70"], skipped: ["n20", "n80"], out: [40, 50] },
          ko
            ? "70 은 65 보다 큽니다. 80 은 건너뛰고 왼쪽만 봅니다."
            : "70 is above 65. Skip 80 and look only to the left.",
        ),
        inRange(
          {
            at: "n60",
            seen: ["n50", "n30", "n40", "n70", "n60"],
            skipped: ["n20", "n80"],
            out: [40, 50, 60],
            done: true,
          },
          ko
            ? "60 을 적으면 끝입니다. 40, 50, 60 을 찾는 동안 20 과 80 은 보지도 않았습니다."
            : "60 is the last. On the way to 40, 50 and 60, we never even looked at 20 and 80.",
        ),
      ],
    },
  ];
}

export function describe(s: NearState): string {
  if (s.kind === "near")
    return `near ${ASK}: at ${s.at?.slice(1) ?? "-"}, compared ${s.seen.length}, below ${s.below ?? "-"}, above ${s.above ?? "-"}${s.done ? ", done" : ""}`;
  return `range ${RANGE.join(" to ")}: at ${s.at?.slice(1) ?? "-"}, written ${s.out.join(" ") || "nothing"}, skipped ${s.skipped.map((x) => x.slice(1)).join(" ") || "none"}`;
}
