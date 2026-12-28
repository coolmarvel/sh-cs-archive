// 표시는 줄에 세울 때 (DSA-001). 꺼낼 때 표시하면 같은 곳이 여러 번 서고, 표시하지 않으면 끝나지 않는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { MAP, neighbors, type Graph, type Id } from "../graph-dots-and-lines/graph";

export interface Entry {
  id: Id;
  /** 몇 번째로 줄에 섰나 (0부터) */
  no: number;
}

export interface MarkStep {
  out: Entry | null;
  /** 꺼냈지만 이미 둘러본 곳이라 버렸나 */
  wasted: boolean;
  added: readonly Entry[];
  queue: readonly Entry[];
  /** 표시한 점 */
  marked: readonly Id[];
  /** 지금까지 줄에 선 수 */
  entered: number;
}

/** 줄에 세울 때("in") 또는 꺼낼 때("out") 표시하는 너비 우선 탐색 */
export function run(g: Graph, start: Id, when: "in" | "out"): MarkStep[] {
  let no = 0;
  const enter = (id: Id): Entry => ({ id, no: no++ });
  let queue = [enter(start)];
  let marked: Id[] = when === "in" ? [start] : [];
  const steps: MarkStep[] = [
    { out: null, wasted: false, added: queue, queue, marked, entered: no },
  ];
  while (queue.length) {
    const [out, ...rest] = queue;
    const wasted = when === "out" && marked.includes(out.id);
    if (when === "out" && !wasted) marked = [...marked, out.id];
    const added = wasted
      ? []
      : neighbors(g, out.id)
          .filter((w) => !marked.includes(w))
          .map(enter);
    if (when === "in") marked = [...marked, ...added.map((e) => e.id)];
    queue = [...rest, ...added];
    steps.push({ out, wasted, added, queue, marked, entered: no });
  }
  return steps;
}

/** 표시가 없을 때 겹마다 줄에 서는 수. 온 길을 되돌아가는 것까지 모두 센다 */
export function unmarked(g: Graph, start: Id, rounds: number): number[] {
  let now: Record<Id, number> = { [start]: 1 };
  const out = [1];
  for (let i = 0; i < rounds; i++) {
    const next: Record<Id, number> = {};
    for (const [v, n] of Object.entries(now))
      for (const w of neighbors(g, v)) next[w] = (next[w] ?? 0) + n;
    now = next;
    out.push(Object.values(now).reduce((a, b) => a + b, 0));
  }
  return out;
}

export const IN = run(MAP, "A", "in");
export const OUT = run(MAP, "A", "out");
export const FLOOD = unmarked(MAP, "A", 6);

export interface MarkState {
  view: "in" | "out" | "flood";
  out: Entry | null;
  wasted: boolean;
  added: readonly Entry[];
  queue: readonly Entry[];
  marked: readonly Id[];
  entered: number;
  /** 표시가 없을 때 보인 겹의 수 */
  rounds: number;
}

export function scenarios(locale: Locale): Scenario<MarkState>[] {
  const ko = locale === "ko";
  const step = (view: "in" | "out", i: number, caption: string): Frame<MarkState> => ({
    state: { view, ...(view === "in" ? IN : OUT)[i], rounds: 0 },
    caption,
  });
  const flood = (rounds: number, caption: string): Frame<MarkState> => ({
    state: {
      view: "flood",
      out: null,
      wasted: false,
      added: [],
      queue: [],
      marked: [],
      entered: 0,
      rounds,
    },
    caption,
  });
  return [
    {
      label: ko ? "세울 때 표시" : "Mark going in",
      frames: [
        step(
          "in",
          1,
          ko
            ? "B 와 C 를 줄에 세우면서 바로 표시합니다. 초록이 표시한 곳입니다."
            : "B and C are marked the moment they join the queue. Green means marked.",
        ),
        step(
          "in",
          2,
          ko
            ? "B 를 꺼냅니다. 처음 보는 D 와 E 를 세우고 표시합니다."
            : "Take B. D and E are new, so they join and get marked.",
        ),
        step(
          "in",
          3,
          ko
            ? "C 를 꺼냅니다. E 에는 벌써 표시가 있으니 F 만 세웁니다."
            : "Take C. E already carries a mark, so only F joins.",
        ),
        step(
          "in",
          5,
          ko
            ? "D 는 새 이웃이 없고, E 에서 찾은 G 가 서면서 표시됩니다."
            : "D brings nothing new. G, found from E, joins and is marked.",
        ),
        step(
          "in",
          7,
          ko
            ? "끝까지 줄에 선 것은 일곱입니다. 곳마다 딱 한 번입니다."
            : "In the end seven entries have been in the queue. Each place, exactly once.",
        ),
      ],
    },
    {
      label: ko ? "꺼낼 때 표시" : "Mark coming out",
      frames: [
        step(
          "out",
          1,
          ko
            ? "이번에는 꺼낼 때 표시합니다. A 만 표시되고 B 와 C 는 아직입니다."
            : "This time we mark on the way out. Only A is marked, B and C are not yet.",
        ),
        step(
          "out",
          2,
          ko
            ? "B 를 꺼내고 D 와 E 를 세웁니다. E 에는 아직 표시가 없습니다."
            : "Take B, and D and E join. E does not carry a mark yet.",
        ),
        step(
          "out",
          3,
          ko
            ? "C 를 꺼냅니다. 표시가 없으니 E 가 또 섭니다. 줄에 E 가 둘입니다."
            : "Take C. With no mark on it, E joins again. Now there are two of E.",
        ),
        step(
          "out",
          6,
          ko
            ? "둘째 E 는 꺼내 보니 이미 둘러본 곳입니다. 자리만 차지했습니다."
            : "The second E comes out, but E has been looked around already. It was wasted room.",
        ),
        step(
          "out",
          7,
          ko
            ? "F 를 꺼내니 G 도 또 섭니다. E 에서 온 G 가 아직 줄에 있어서입니다."
            : "Take F, and G joins again, because the G that came from E is still waiting.",
        ),
        step(
          "out",
          9,
          ko
            ? "답은 같지만 아홉 번 섰습니다. 선이 많을수록 이 차이가 커집니다."
            : "The answer is the same, but nine entries were made. More lines, more waste.",
        ),
      ],
    },
    {
      label: ko ? "표시 없이" : "No marks",
      frames: [
        flood(
          0,
          ko
            ? "표시를 아예 하지 않으면 어떨까요? 처음에는 A 하나입니다."
            : "What if nothing is ever marked? At first there is just A.",
        ),
        flood(
          2,
          ko
            ? "B 와 C 는 A 도 다시 세웁니다. 온 길을 되돌아가 여섯이 섭니다."
            : "B and C put A back in the queue as well. Going back counts too, so six join.",
        ),
        flood(
          4,
          ko
            ? "겹마다 두 배 이상으로 늘어납니다. 있는 곳은 일곱뿐인데도 그렇습니다."
            : "Each round at least doubles, even though there are only seven places.",
        ),
        flood(
          6,
          ko
            ? "여섯째 겹에는 219 가 섭니다. 줄이 비지 않으니 끝나지도 않습니다."
            : "In round six, 219 join. The queue never gets empty, so this never ends.",
        ),
      ],
    },
  ];
}

export function describe(s: MarkState): string {
  if (s.view === "flood") return `no marks: ${FLOOD.slice(0, s.rounds + 1).join(", ")}`;
  const name = (e: Entry) => `${e.id}#${e.no}`;
  return `mark ${s.view}: out ${s.out ? name(s.out) : "nothing"}${s.wasted ? " (seen before)" : ""}, new ${
    s.added.map(name).join(" ") || "none"
  }, queue ${s.queue.map(name).join(" ") || "empty"}, marked ${s.marked.join(" ")}, entered ${s.entered}`;
}
