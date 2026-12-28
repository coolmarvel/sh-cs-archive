// 쌓는 곳을 직접 들고 돌기 (DSA-002). 이웃을 모두 쌓는 법, 어디까지 봤나 적는 법, 그리고 쌓을 때 표시하면 깊이 우선이 아닌 까닭.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { MAP, neighbors, type Graph, type Id } from "../graph-dots-and-lines/graph";

export interface Entry {
  no: number;
  id: Id;
  /** 이웃을 몇째까지 봤나 (어디까지 봤나 적는 법) */
  seen: number;
}

export interface PileStep {
  /** 방금 꺼낸 곳 */
  out: Id | null;
  /** 이미 표시가 있어 버렸다 */
  wasted: boolean;
  /** 방금 쌓은 것 */
  added: readonly number[];
  /** 쌓인 것. 뒤가 맨 위다 */
  pile: readonly Entry[];
  /** 표시한 곳. 표시한 차례다 */
  marked: readonly Id[];
  /** 지금까지 쌓은 수 */
  pushes: number;
}

/** 맨 위를 꺼내 이웃을 모두 쌓는다. early 면 쌓을 때, 아니면 꺼낼 때 표시한다 */
export function pushAll(g: Graph, start: Id, early = false): PileStep[] {
  let no = 1;
  let pile: Entry[] = [{ no: 0, id: start, seen: 0 }];
  let marked: Id[] = early ? [start] : [];
  const steps: PileStep[] = [{ out: null, wasted: false, added: [0], pile, marked, pushes: 1 }];
  while (pile.length) {
    const top = pile[pile.length - 1];
    pile = pile.slice(0, -1);
    const wasted = !early && marked.includes(top.id);
    let added: Entry[] = [];
    if (!wasted) {
      if (!early) marked = [...marked, top.id];
      added = neighbors(g, top.id)
        .filter((w) => !marked.includes(w))
        .map((id) => ({ no: no++, id, seen: 0 }));
      if (early) marked = [...marked, ...added.map((e) => e.id)];
      pile = [...pile, ...added];
    }
    steps.push({ out: top.id, wasted, added: added.map((e) => e.no), pile, marked, pushes: no });
  }
  return steps;
}

/** 맨 위를 빼지 않고 이웃을 하나씩만 본다. 다 봤을 때 뺀다 */
export function onePerTurn(g: Graph, start: Id): PileStep[] {
  let no = 1;
  let pile: Entry[] = [{ no: 0, id: start, seen: 0 }];
  let marked: Id[] = [start];
  const steps: PileStep[] = [{ out: null, wasted: false, added: [0], pile, marked, pushes: 1 }];
  while (pile.length) {
    const top = pile[pile.length - 1];
    const near = neighbors(g, top.id);
    let seen = top.seen;
    while (seen < near.length && marked.includes(near[seen])) seen++;
    if (seen === near.length) {
      pile = pile.slice(0, -1);
      steps.push({ out: top.id, wasted: false, added: [], pile, marked, pushes: no });
      continue;
    }
    const next: Entry = { no: no++, id: near[seen], seen: 0 };
    marked = [...marked, next.id];
    pile = [...pile.slice(0, -1), { ...top, seen: seen + 1 }, next];
    steps.push({ out: null, wasted: false, added: [next.no], pile, marked, pushes: no });
  }
  return steps;
}

/** 쌓을 때 표시하면 차례가 틀어지는 가장 작은 그래프 */
export const SMALL: Graph = {
  dots: ["A", "B", "C", "D"],
  lines: [
    ["A", "B"],
    ["A", "C"],
    ["A", "D"],
    ["B", "D"],
  ],
};

export const ALL = pushAll(MAP, "A");
export const ONE = onePerTurn(MAP, "A");
export const EARLY = pushAll(SMALL, "A", true);

export interface PileState extends PileStep {
  view: "all" | "one" | "early";
}

export function scenarios(locale: Locale): Scenario<PileState>[] {
  const ko = locale === "ko";
  const f = (view: PileState["view"], s: PileStep, caption: string): Frame<PileState> => ({
    state: { view, ...s },
    caption,
  });
  const all = (i: number, caption: string) => f("all", ALL[i], caption);
  const one = (i: number, caption: string) => f("one", ONE[i], caption);
  const early = (i: number, caption: string) => f("early", EARLY[i], caption);
  return [
    {
      label: ko ? "이웃을 모두 쌓기" : "Push them all",
      frames: [
        all(
          0,
          ko
            ? "A 를 쌓고 시작합니다. 맨 위를 꺼내 표시하고, 표시 없는 이웃을 모두 쌓습니다."
            : "Start with A on the pile. Take the top, mark it, and push all neighbors without a mark.",
        ),
        all(
          1,
          ko
            ? "A 를 꺼내고 B 와 C 를 쌓습니다. 맨 위는 나중에 쌓은 C 입니다."
            : "Take A and push B and C. On top is C, which was pushed last.",
        ),
        all(2, ko ? "C 를 꺼내고 E 와 F 를 쌓습니다." : "Take C, and push E and F."),
        all(3, ko ? "F 를 꺼내고 G 를 쌓습니다." : "Take F, and push G."),
        all(
          4,
          ko
            ? "G 를 꺼냅니다. E 에 아직 표시가 없으니 또 쌓습니다. E 가 둘이 됐습니다."
            : "Take G. E has no mark yet, so it is pushed again. Now there are two of E.",
        ),
        all(
          5,
          ko
            ? "위의 E 를 꺼내고 B 를 또 쌓습니다. 아래에 남은 E 와 B 는 쓸모가 없어졌습니다."
            : "Take the upper E, and push B again. The E and B further down are now useless.",
        ),
        all(6, ko ? "B 를 꺼내고 D 를 쌓습니다." : "Take B, and push D."),
        all(
          7,
          ko
            ? "D 를 꺼냅니다. 이제 일곱 곳을 모두 표시했습니다."
            : "Take D. All seven places carry a mark now.",
        ),
        all(
          9,
          ko
            ? "남은 E 와 B 는 꺼내자마자 버립니다. 일곱 곳에 아홉 번 쌓았습니다."
            : "The E and B that are left are thrown away. Nine pushes for seven places.",
        ),
      ],
    },
    {
      label: ko ? "어디까지 봤나" : "Keep your place",
      frames: [
        one(
          0,
          ko
            ? "이웃을 몇째까지 봤는지 함께 적습니다. A 는 이웃 둘 가운데 0째까지 봤습니다."
            : "Note how many neighbors have been looked at. For A it is 0 of 2.",
        ),
        one(
          1,
          ko
            ? "A 를 빼지 않고 첫 이웃 B 만 봅니다. 처음 보는 곳이니 표시하고 위에 쌓습니다."
            : "Leave A there and look at its first neighbor, B. It is new: mark it and push it.",
        ),
        one(
          2,
          ko
            ? "B 의 첫 이웃 A 는 표시가 있어 지나치고, 둘째 이웃 D 를 쌓습니다."
            : "The first neighbor of B is A, which has a mark. The second one, D, is pushed.",
        ),
        one(
          3,
          ko
            ? "D 는 이웃을 다 봤으니 이때 뺍니다. B 는 셋 가운데 둘째까지 본 그대로입니다."
            : "D has looked at all its neighbors, so now it goes. B is still at 2 of 3.",
        ),
        one(
          4,
          ko
            ? "B 의 셋째 이웃 E 로 갑니다. 부르기로 돌 때와 똑같은 차례입니다."
            : "Go to E, the third neighbor of B. The order is the same as with calls.",
        ),
        one(
          7,
          ko
            ? "G 까지 갔을 때가 가장 많아 여섯입니다. 쌓인 것은 늘 지금 온 길입니다."
            : "At G there are six, the most there will ever be. The pile is always the way we came.",
        ),
      ],
    },
    {
      label: ko ? "쌓을 때 표시하면" : "Mark on push",
      frames: [
        early(
          0,
          ko
            ? "네 곳뿐인 그래프입니다. 이번에는 이웃을 모두 쌓되, 쌓을 때 표시합니다."
            : "A graph of four places. This time we push all neighbors and mark them as we push.",
        ),
        early(
          1,
          ko
            ? "A 를 꺼내고 B, C, D 를 쌓습니다. 셋에 벌써 표시가 있습니다."
            : "Take A and push B, C and D. All three have their mark already.",
        ),
        early(
          2,
          ko
            ? "D 를 꺼냅니다. 이웃 B 에 표시가 있으니 쌓지 않습니다."
            : "Take D. Its neighbor B already has a mark, so nothing is pushed.",
        ),
        early(
          3,
          ko
            ? "다음은 C 입니다. 막힐 때까지 갔다면 D 의 이웃 B 의 차례였을 것입니다."
            : "Next is C. If we went on until stuck, it would have been B, the neighbor of D.",
        ),
        early(
          4,
          ko
            ? "B 가 마지막입니다. 모두 찾기는 했지만 깊이 우선의 차례는 아닙니다."
            : "B comes last. We have found everything, but not in depth-first order.",
        ),
      ],
    },
  ];
}

export function describe(s: PileState): string {
  const pile = s.pile.map((e) => (s.view === "one" ? `${e.id}:${e.seen}` : e.id)).join(" ");
  return `${s.view}: out ${s.out ?? "nothing"}${s.wasted ? " (thrown away)" : ""}, pile ${
    pile || "empty"
  }, marked ${s.marked.join(" ") || "none"}, pushes ${s.pushes}`;
}
