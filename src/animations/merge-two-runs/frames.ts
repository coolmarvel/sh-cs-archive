// 정렬된 두 줄 합치기 (DSA-005). 두 줄의 맨 앞만 견주어 작은 것을 아래로 옮긴다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { cardsOf, nameOf, type Card } from "../insertion-sort/cards";
import { merge } from "./merge";

export const PAIR = { left: [2, 5, 8], right: [3, 6, 9] } as const;
export const APART = { left: [1, 2, 3], right: [7, 8, 9] } as const;
/** 값이 같은 두 장. 왼쪽 줄의 것이 5A 다 */
export const TIES: { left: readonly Card[]; right: readonly Card[] } = {
  left: [
    { id: "l0", key: 5, label: "5A" },
    { id: "l1", key: 8 },
  ],
  right: [
    { id: "r0", key: 5, label: "5B" },
    { id: "r1", key: 6 },
  ],
};

export interface MergeState {
  left: readonly Card[];
  right: readonly Card[];
  /** 아래로 옮긴 카드의 수. 왼쪽에서 i 장, 오른쪽에서 j 장 */
  i: number;
  j: number;
  /** 옮긴 차례대로 놓인 줄 */
  out: readonly Card[];
  /** 방금 옮긴 카드들 */
  moved: readonly string[];
  /** 지금까지 견준 횟수 */
  count: number;
}

/** k 장을 옮긴 뒤의 모습. fresh 장이 이번 단계에 옮긴 것이다 */
export function after(
  left: readonly Card[],
  right: readonly Card[],
  k: number,
  fresh: number,
): MergeState {
  const steps = merge(left, right).steps.slice(0, k);
  return {
    left,
    right,
    i: steps.filter((s) => s.from === "left").length,
    j: steps.filter((s) => s.from === "right").length,
    out: steps.map((s) => s.card),
    moved: steps.slice(k - fresh).map((s) => s.card.id),
    count: steps.filter((s) => s.compared).length,
  };
}

export function scenarios(locale: Locale): Scenario<MergeState>[] {
  const ko = locale === "ko";
  const line = (left: readonly Card[], right: readonly Card[]) => {
    let done = 0;
    return (k: number, caption: string): Frame<MergeState> => {
      const state = after(left, right, k, k - done);
      done = k;
      return { state, caption };
    };
  };
  const a = line(cardsOf(PAIR.left, "l"), cardsOf(PAIR.right, "r"));
  const b = line(cardsOf(APART.left, "l"), cardsOf(APART.right, "r"));
  const c = line(TIES.left, TIES.right);
  return [
    {
      label: ko ? "두 줄 합치기" : "Two lines into one",
      frames: [
        a(
          0,
          ko
            ? "저마다 정렬된 두 줄입니다. 정렬된 한 줄로 합치려 합니다."
            : "Two lines, each in order. We want one line that is in order as well.",
        ),
        a(
          1,
          ko
            ? "맨 앞의 2 와 3 만 견줍니다. 더 작은 2 를 아래로 옮깁니다."
            : "We compare only the two in front, 2 and 3. The 2 is smaller and moves down.",
        ),
        a(
          2,
          ko
            ? "이제 맨 앞은 5 와 3 입니다. 이번에는 3 을 옮깁니다."
            : "Now 5 and 3 are in front. This time the 3 moves down.",
        ),
        a(
          4,
          ko
            ? "5 와 6 에서는 5 를, 8 과 6 에서는 6 을 옮깁니다."
            : "Between 5 and 6 it is the 5, and between 8 and 6 it is the 6.",
        ),
        a(
          5,
          ko
            ? "8 과 9 에서 8 을 옮기니 왼쪽 줄이 비었습니다. 다섯 번 견줬습니다."
            : "Between 8 and 9 it is the 8, and the left line is empty. That was the fifth comparison.",
        ),
        a(
          6,
          ko
            ? "남은 9 는 견줄 상대가 없으니 그대로 옮깁니다. 여섯 장이 정렬되었습니다."
            : "The 9 has nothing left to be compared with, so it just moves. All six cards are in order.",
        ),
      ],
    },
    {
      label: ko ? "한쪽이 먼저 비면" : "One line runs out",
      frames: [
        b(
          0,
          ko
            ? "이번에는 왼쪽 카드가 모두 오른쪽 카드보다 작습니다."
            : "Here every card on the left is smaller than every card on the right.",
        ),
        b(
          1,
          ko
            ? "1 과 7 을 견주고 1 을 옮깁니다. 오른쪽 맨 앞은 계속 7 입니다."
            : "1 is compared with 7 and moves down. The 7 stays in front on the right.",
        ),
        b(
          3,
          ko
            ? "2 와 3 도 7 과 견주고 옮깁니다. 세 번 만에 왼쪽이 비었습니다."
            : "2 and 3 are compared with 7 too. After three comparisons the left line is empty.",
        ),
        b(
          6,
          ko
            ? "7, 8, 9 는 이미 차례대로라 그대로 옮깁니다. 견준 것은 세 번뿐입니다."
            : "7, 8 and 9 are in order already and just move. Three comparisons were all it took.",
        ),
      ],
    },
    {
      label: ko ? "값이 같으면" : "Equal values",
      frames: [
        c(
          0,
          ko
            ? "두 줄에 5 가 하나씩 있습니다. 왼쪽 것을 5A, 오른쪽 것을 5B 라고 합시다."
            : "There is a 5 in each line. Let us call the left one 5A and the right one 5B.",
        ),
        c(
          1,
          ko
            ? "견주니 같습니다. 같을 때는 왼쪽 것을 먼저 옮기기로 합니다."
            : "They are equal. In that case, the rule is that the left one goes first.",
        ),
        c(
          2,
          ko
            ? "8 과 5B 에서는 5B 가 작습니다. 두 5 가 왼쪽, 오른쪽 차례로 놓였습니다."
            : "Between 8 and 5B it is 5B. The two 5s now stand with the left one first.",
        ),
        c(
          4,
          ko
            ? "6 과 8 도 옮겼습니다. 왼쪽을 먼저 옮기면 같은 값의 차례가 지켜집니다."
            : "The 6 and the 8 follow. With the left one first, equal values keep their order.",
        ),
      ],
    },
  ];
}

export function describe(s: MergeState): string {
  const names = (cards: readonly Card[]) => cards.map(nameOf).join(" ") || "empty";
  return `left ${names(s.left.slice(s.i))}, right ${names(s.right.slice(s.j))}, merged ${names(s.out)}, ${s.count} compared`;
}
