// 차례로 돌기 (DSA-009). 왼쪽, 나, 오른쪽 차례로 돌면 정렬된 차례로 적힌다. 다음 값은 돌지 않고도 찾는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { TREE } from "../bst-find-and-insert/frames";
import { inOrder, pathTo, spotsOf, type Node, type Spot } from "../bst-find-and-insert/tree";

export interface OrderState {
  spots: readonly Spot[];
  /** 지금 보는 노드 */
  at: string | null;
  /** 왼쪽이 끝나기를 기다리는 노드 */
  waiting: readonly string[];
  /** 적은 값 */
  out: readonly number[];
  /** 다음 값 찾기: 묻는 노드와 답 */
  from: string | null;
  answer: string | null;
  /** 답이 아니라고 지나온 노드 */
  passed: readonly string[];
}

/** 노드 x 바로 다음에 적히는 노드. 오른쪽이 있으면 그 안의 맨 왼쪽, 없으면 처음으로 왼쪽에서 올라온 조상 */
export function nextOf(t: Node, key: number): Node | null {
  const path = pathTo(t, key);
  const me = path.at(-1);
  if (!me || me.key !== key) return null;
  if (me.right) {
    let n = me.right;
    while (n.left) n = n.left;
    return n;
  }
  for (let i = path.length - 2; i >= 0; i--)
    if (path[i].left?.id === path[i + 1].id) return path[i];
  return null;
}

export function scenarios(locale: Locale): Scenario<OrderState>[] {
  const ko = locale === "ko";
  const spots = spotsOf(TREE);
  const base: OrderState = {
    spots,
    at: null,
    waiting: [],
    out: [],
    from: null,
    answer: null,
    passed: [],
  };
  const sorted = inOrder(TREE).map((n) => n.key);
  const f = (s: Partial<OrderState>, caption: string): Frame<OrderState> => ({
    state: { ...base, ...s },
    caption,
  });
  return [
    {
      label: ko ? "모두 돌기" : "Visiting all",
      frames: [
        f(
          {},
          ko
            ? "어느 노드에서나 하는 일이 같습니다. 왼쪽을 모두 돌고, 나를 적고, 오른쪽을 돕니다."
            : "The rule is the same at every node: do all of the left, write yourself down, do the right.",
        ),
        f(
          { at: "n30", waiting: ["n50", "n30"] },
          ko
            ? "50 은 왼쪽이 끝나기를 기다립니다. 30 도 왼쪽이 있으니 기다립니다."
            : "50 waits until its left is done. 30 has a left side as well, so it waits too.",
        ),
        f(
          { at: "n20", waiting: ["n50", "n30"], out: sorted.slice(0, 1) },
          ko
            ? "20 은 왼쪽이 없습니다. 그래서 맨 먼저 적힙니다."
            : "20 has no left side. So it is the first to be written.",
        ),
        f(
          { at: "n40", waiting: ["n50"], out: sorted.slice(0, 3) },
          ko
            ? "20 이 끝나 30 을 적고, 30 의 오른쪽인 40 을 적습니다."
            : "With 20 done, 30 is written, and then 40, which is to the right of 30.",
        ),
        f(
          { at: "n50", out: sorted.slice(0, 4) },
          ko
            ? "50 의 왼쪽이 모두 끝났습니다. 이제 50 을 적습니다."
            : "All of the left of 50 is done. Now it is the turn of 50.",
        ),
        f(
          { at: "n70", out: sorted.slice(0, 6) },
          ko
            ? "오른쪽도 똑같이 합니다. 70 은 왼쪽의 60 을 기다렸다가 적힙니다."
            : "The right works the same way. 70 waits for the 60 on its left and is written after it.",
        ),
        f(
          { at: "n80", out: sorted },
          ko
            ? "80 을 적으면 끝입니다. 정렬한 적이 없는데 작은 것부터 차례로 적혔습니다."
            : "80 comes last. Nothing was ever sorted, yet the values are written in order.",
        ),
      ],
    },
    {
      label: ko ? "다음 값 찾기" : "The next value",
      frames: [
        f(
          { at: "n40", from: "n40" },
          ko
            ? "40 의 다음 값은 무엇일까요? 모두 돌지 않고도 알 수 있습니다."
            : "What comes right after 40? There is no need to visit everything.",
        ),
        f(
          { at: "n30", from: "n40", passed: ["n30"] },
          ko
            ? "40 은 오른쪽이 비어 위로 갑니다. 30 에는 오른쪽에서 올라왔으니 30 은 더 작습니다."
            : "The right of 40 is empty, so go up. We come to 30 from its right, so 30 is less.",
        ),
        f(
          { at: "n50", from: "n40", answer: "n50", passed: ["n30"] },
          ko
            ? "50 에는 왼쪽에서 올라왔습니다. 처음 만난 그런 조상, 50 이 다음 값입니다."
            : "We come to 50 from its left. It is the first such ancestor, so 50 is the next value.",
        ),
        f(
          { at: "n70", from: "n50" },
          ko
            ? "50 의 다음은 어떨까요? 50 은 오른쪽이 있으니 그 안에서 가장 작은 값입니다."
            : "And after 50? It does have a right side, so it is the smallest value in there.",
        ),
        f(
          { at: "n60", from: "n50", answer: "n60" },
          ko
            ? "70 에서 왼쪽으로 끝까지 가면 60 입니다. 60 이 50 의 다음 값입니다."
            : "From 70, go left as far as it goes. That is 60, the value right after 50.",
        ),
      ],
    },
  ];
}

export function describe(s: OrderState): string {
  if (s.from)
    return `after ${s.from.slice(1)}: at ${s.at?.slice(1)}${s.answer ? `, next is ${s.answer.slice(1)}` : ""}`;
  return `at ${s.at?.slice(1) ?? "the start"}, waiting ${s.waiting.map((x) => x.slice(1)).join(" ") || "none"}, written ${s.out.join(" ") || "nothing"}`;
}
