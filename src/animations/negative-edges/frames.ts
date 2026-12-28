// 음수가 섞이면 (DSA-003). 다익스트라가 틀리는 까닭을 그래프와 시각으로 보고, 모두에 같은 수를 더해도 안 되는 까닭을 본다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import type { Id } from "../graph-dots-and-lines/graph";
import {
  dijkstra,
  pathCost,
  roadCost,
  startNotes,
  type Fix,
  type Notes,
  type Roads,
} from "../weighted-paths/roads";

/** 한쪽으로만 가는 길 넷. C 에서 B 로 가면 값이 3 줄어든다 */
export const SLOPE: Roads = {
  dots: ["A", "B", "C", "D"],
  roads: [
    ["A", "B", 2],
    ["A", "C", 4],
    ["C", "B", -3],
    ["B", "D", 1],
  ],
  oneWay: true,
};

/** 음수를 없애려고 모두에 더해 보는 수 */
export const ADD = 3;
export const RAISED: Roads = {
  ...SLOPE,
  roads: SLOPE.roads.map(([a, b, cost]) => [a, b, cost + ADD] as const),
};

export const STEPS = dijkstra(SLOPE, "A");
/** 진짜 답: C 를 거쳐 오는 길 */
export const TRUTH: readonly Id[] = ["A", "C", "B", "D"];
export const SHORT: readonly Id[] = ["A", "B"];
export const ROUND: readonly Id[] = ["A", "C", "B"];

export interface NegativeState {
  view: "late" | "clock" | "raise";
  raised: boolean;
  notes: Notes;
  settled: readonly Id[];
  now: Id | null;
  fixed: readonly Fix[];
  /** C 에서 B 로 온 값. 이미 확정한 뒤라 쓰지 않았다 */
  late: number | null;
  /** 눈여겨보는 길 */
  path: readonly Id[];
  /** 견준 두 길의 값. 하나씩 나온다 */
  sums: readonly number[];
}

export function scenarios(locale: Locale): Scenario<NegativeState>[] {
  const ko = locale === "ko";
  const blank: NegativeState = {
    view: "late",
    raised: false,
    notes: startNotes("A"),
    settled: [],
    now: null,
    fixed: [],
    late: null,
    path: [],
    sums: [],
  };
  const f = (part: Partial<NegativeState>, caption: string): Frame<NegativeState> => ({
    state: { ...blank, ...part },
    caption,
  });
  const late = STEPS[3].notes.C.cost + roadCost(SLOPE, "C", "B");
  const raise = { view: "raise", notes: {} } as const;
  return [
    {
      label: ko ? "확정한 뒤에 온 길" : "Too late",
      frames: [
        f(
          {},
          ko
            ? "C 에서 B 로 가는 길에 -3 이 적혀 있습니다. 지나면 값이 3 줄어드는 길입니다."
            : "The road from C to B says -3. Taking it lowers the total by 3.",
        ),
        f(
          STEPS[0],
          ko
            ? "늘 하던 대로 합니다. A 를 확정하고 B 에 2, C 에 4 를 적습니다."
            : "We work as before. A is settled, B gets a 2 and C gets a 4.",
        ),
        f(
          STEPS[1],
          ko
            ? "가장 작은 B 를 2 로 확정하고, D 에 3 을 적습니다."
            : "B is the smallest, so we settle it at 2 and write 3 at D.",
        ),
        f(STEPS[2], ko ? "D 도 3 으로 확정합니다." : "D is settled too, at 3."),
        f(
          { ...STEPS[3], late },
          ko
            ? "끝으로 C 를 4 로 확정합니다. C 에서 B 로 가면 1 인데, B 는 이미 2 로 확정했습니다."
            : "C comes last, at 4. From C to B makes 4 - 3 = 1, but B has been settled at 2.",
        ),
        f(
          { ...STEPS[3], now: null, late, path: TRUTH },
          ko
            ? "맞는 답은 C 를 거치는 경로입니다. B 는 1, D 는 2 여야 하는데 둘 다 틀렸습니다."
            : "The right path goes through C. B should be 1 and D should be 2. We got both wrong.",
        ),
      ],
    },
    {
      label: ko ? "시각으로 보면" : "On a clock",
      frames: [
        f(
          { view: "clock", ...STEPS[0] },
          ko
            ? "시각 위에 놓아 봅니다. 0분에 A 를 떠나면 B 에는 2분, C 에는 4분에 닿습니다."
            : "Let us put it on a clock. Leave A at 0, and you reach B at 2 and C at 4.",
        ),
        f(
          { view: "clock", ...STEPS[1] },
          ko ? "2분에 B 에 닿습니다. D 에는 3분입니다." : "At 2 we reach B. D will come at 3.",
        ),
        f({ view: "clock", ...STEPS[2] }, ko ? "3분에 D 에 닿습니다." : "At 3 we reach D."),
        f(
          { view: "clock", ...STEPS[3], late },
          ko
            ? "4분에 C 에 닿았습니다. 여기서 B 로 가면 1분에 닿는다고 합니다. 이미 지난 때입니다."
            : "At 4 we reach C. From here, B would be reached at 1. That moment has already passed.",
        ),
      ],
    },
    {
      label: ko ? "모두에 3 을 더하면" : "Adding 3 to all",
      frames: [
        f(
          raise,
          ko
            ? "음수를 없애 보려고 합니다. 가장 작은 것이 -3 이니 모든 길에 3 을 더합니다."
            : "Let us try to get rid of the minus. The lowest is -3, so we add 3 to every road.",
        ),
        f(
          { ...raise, raised: true, path: SHORT, sums: [pathCost(RAISED, SHORT)] },
          ko
            ? "이제 음수가 없습니다. A 에서 B 로 바로 가는 길은 5 입니다."
            : "No minus is left. The direct road from A to B now costs 5.",
        ),
        f(
          {
            ...raise,
            raised: true,
            path: ROUND,
            sums: [pathCost(RAISED, SHORT), pathCost(RAISED, ROUND)],
          },
          ko
            ? "C 를 거치는 경로는 7 + 0 = 7 입니다. 바로 가는 길이 더 싸다는 답이 나옵니다."
            : "Going through C costs 7 + 0 = 7. So the answer would be the direct road.",
        ),
        f(
          { ...raise, path: ROUND, sums: [pathCost(SLOPE, SHORT), pathCost(SLOPE, ROUND)] },
          ko
            ? "본디 값은 2 와 1 입니다. 길 둘을 지나면 3 이 두 번 붙어서 순서가 뒤집혔습니다."
            : "The real costs are 2 and 1. Two roads got the 3 twice, and that flipped the order.",
        ),
      ],
    },
  ];
}

export function describe(s: NegativeState): string {
  const parts: string[] = [s.view];
  if (s.view === "raise") {
    parts.push(s.raised ? `${ADD} added to every road` : "as written");
    if (s.path.length) parts.push(`path ${s.path.join(" ")}`);
    if (s.sums.length) parts.push(`sums ${s.sums.join(" and ")}`);
    return parts.join("; ");
  }
  parts.push(SLOPE.dots.map((id) => `${id} ${s.notes[id]?.cost ?? "?"}`).join(", "));
  parts.push(`settled ${s.settled.join(" ") || "none"}`);
  if (s.now) parts.push(`now ${s.now}`);
  if (s.late !== null) parts.push(`a later way to B costs ${s.late}`);
  if (s.path.length) parts.push(`the right way is ${s.path.join(" ")}`);
  return parts.join("; ");
}
