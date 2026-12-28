// 가장 가까운 곳부터 확정한다 (DSA-003). 다익스트라를 돌리고, 시각 위에 놓아 까닭을 보고, 무게가 모두 같을 때를 본다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import type { Id } from "../graph-dots-and-lines/graph";
import {
  TOWN,
  dijkstra,
  startNotes,
  type Fix,
  type Notes,
  type Roads,
} from "../weighted-paths/roads";

export interface ClosestState {
  view: "settle" | "clock" | "same";
  notes: Notes;
  /** 확정한 곳. 확정한 차례다 */
  settled: readonly Id[];
  /** 이번 단계에 확정한 곳. 한 단계에 둘을 확정할 때도 있다. 마지막이 가장 나중이다 */
  now: readonly Id[];
  /** 이번에 적거나 고친 것 */
  fixed: readonly Fix[];
}

/** 모든 길이 1분인 같은 지도 */
export const FLAT: Roads = { ...TOWN, roads: TOWN.roads.map(([a, b]) => [a, b, 1] as const) };
export const STEPS = dijkstra(TOWN, "A");
export const FLAT_STEPS = dijkstra(FLAT, "A");

export const mapOf = (s: ClosestState) => (s.view === "same" ? FLAT : TOWN);

export function scenarios(locale: Locale): Scenario<ClosestState>[] {
  const ko = locale === "ko";
  const start = { notes: startNotes("A"), settled: [], now: [], fixed: [] };
  const f = (s: ClosestState, caption: string): Frame<ClosestState> => ({ state: s, caption });
  const step = (view: "settle" | "clock", i: number, caption: string) =>
    f({ view, ...(i < 0 ? start : { ...STEPS[i], now: [STEPS[i].now] }) }, caption);
  /** 1분 지도에서 여러 걸음을 한 단계로. 고친 것은 그 사이의 것을 모은다 */
  const flat = (from: number, to: number, caption: string) =>
    f(
      {
        view: "same",
        ...FLAT_STEPS[to],
        now: FLAT_STEPS.slice(from, to + 1).map((x) => x.now),
        fixed: FLAT_STEPS.slice(from, to + 1).flatMap((x) =>
          x.fixed.filter((y) => !FLAT_STEPS[to].settled.includes(y.who)),
        ),
      },
      caption,
    );
  return [
    {
      label: ko ? "가장 작은 것부터" : "Smallest first",
      frames: [
        step(
          "settle",
          -1,
          ko
            ? "A 에 0 을 적고 시작합니다. 나머지는 아직 모릅니다."
            : "We start with a 0 at A. The others are still unknown.",
        ),
        step(
          "settle",
          0,
          ko
            ? "적힌 것은 A 뿐입니다. A 를 확정하고, 거기서 가는 길을 봐서 B 에 4, C 에 1 을 적습니다."
            : "Only A has a number. We settle A, look at its roads, and write 4 at B and 1 at C.",
        ),
        step(
          "settle",
          1,
          ko
            ? "남은 것 가운데 가장 작은 C 를 확정합니다. B 는 4 에서 3 이 되고, D 에는 9 를 적습니다."
            : "C has the smallest number left, so we settle it. B goes from 4 to 3, and D gets a 9.",
        ),
        step(
          "settle",
          2,
          ko
            ? "다음은 3 인 B 입니다. 확정하고 보니 D 가 9 에서 8 이 됩니다."
            : "Next is B with its 3. We settle it, and D goes from 9 to 8.",
        ),
        step(
          "settle",
          3,
          ko ? "D 를 8 로 확정하고 E 에 11 을 적습니다." : "We settle D at 8 and write 11 at E.",
        ),
        step(
          "settle",
          4,
          ko
            ? "E 까지 확정했습니다. 확정한 값은 0, 1, 3, 8, 11 로 한 번도 줄지 않습니다."
            : "E is settled too. The settled numbers, 0, 1, 3, 8 and 11, never go down.",
        ),
      ],
    },
    {
      label: ko ? "시각 위에 놓으면" : "On a clock",
      frames: [
        step(
          "clock",
          0,
          ko
            ? "가로가 시각입니다. 0분에 A 를 떠나면 C 에는 1분, B 에는 4분에 닿습니다."
            : "Left to right is time. Leave A at 0, and you reach C at 1 and B at 4.",
        ),
        step(
          "clock",
          1,
          ko
            ? "가장 먼저 닿는 C 로 건너뜁니다. C 에서 가면 B 는 3분으로 당겨지고, D 는 9분입니다."
            : "We jump to C, the first arrival. From there B moves up to 3, and D comes at 9.",
        ),
        step(
          "clock",
          2,
          ko
            ? "다음 도착은 3분의 B 입니다. 거기서 가면 D 가 8분으로 당겨집니다."
            : "The next arrival is B at 3. From there D moves up to 8.",
        ),
        step(
          "clock",
          3,
          ko
            ? "다음은 8분의 D 입니다. 거기서 가면 E 는 11분입니다."
            : "Next is D at 8. From there we reach E at 11.",
        ),
        step(
          "clock",
          4,
          ko
            ? "새로 적는 때는 지금에 0 이상을 더한 때입니다. 그래서 지난 것은 바뀌지 않습니다."
            : "A new arrival is now plus zero or more. So what has passed can never change.",
        ),
      ],
    },
    {
      label: ko ? "모두 1분이면" : "All one minute",
      frames: [
        f(
          { view: "same", ...start },
          ko
            ? "이번에는 모든 길이 1분입니다. 하는 일은 똑같습니다."
            : "This time every road takes one minute. We do just the same.",
        ),
        flat(
          0,
          0,
          ko ? "A 를 확정하고 B 와 C 에 1 을 적습니다." : "We settle A and write 1 at B and at C.",
        ),
        flat(
          1,
          2,
          ko
            ? "B 와 C 를 차례로 확정합니다. D 는 어느 쪽에서 와도 2 입니다."
            : "We settle B and then C. D gets a 2, whichever of them you come from.",
        ),
        flat(
          3,
          4,
          ko
            ? "D 는 2, E 는 3 입니다. 한 겹씩 넓히는 너비 우선 탐색과 같아졌습니다."
            : "D is 2 and E is 3. It has turned into a breadth-first search, ring by ring.",
        ),
      ],
    },
  ];
}

export function describe(s: ClosestState): string {
  const notes = TOWN.dots.map((id) => `${id} ${s.notes[id]?.cost ?? "?"}`).join(", ");
  const parts = [`${s.view}: ${notes}`, `settled ${s.settled.join(" ") || "none"}`];
  for (const id of s.now) parts.push(`now ${id} at ${s.notes[id].cost}`);
  for (const x of s.fixed) parts.push(`${x.who} ${x.old ?? "?"} to ${x.cost}`);
  return parts.join("; ");
}
