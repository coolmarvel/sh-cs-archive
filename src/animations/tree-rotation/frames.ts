// 회전 (DSA-009). 부모와 자식이 위아래를 바꾼다. 사이에 있던 쪽은 부모가 바뀌고, 차례로 읽은 줄은 그대로다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  height,
  inOrder,
  node,
  rotateLeft,
  rotateRight,
  spotsOf,
  type Node,
  type Spot,
} from "../bst-find-and-insert/tree";

/** 오른쪽 바깥이 깊은 나무 */
export const OUTER = node(30, node(20), node(50, node(40), node(60, null, node(70))));
/** 안쪽으로 꺾인 나무 */
export const INNER = node(30, null, node(50, node(40)));

export interface RotationState {
  spots: readonly Spot[];
  columns: readonly string[];
  /** 올라가는 노드 */
  up: string | null;
  /** 내려가는 노드 */
  down: string | null;
  /** 부모가 바뀌는 노드 */
  handed: string | null;
  height: number;
  /** 차례로 읽은 값 */
  order: readonly number[];
}

export function scenarios(locale: Locale): Scenario<RotationState>[] {
  const ko = locale === "ko";
  const step = (
    t: Node,
    marks: Partial<Pick<RotationState, "up" | "down" | "handed">>,
    caption: string,
  ): Frame<RotationState> => {
    const row = inOrder(t);
    return {
      state: {
        spots: spotsOf(t),
        columns: row.map((n) => n.id),
        up: null,
        down: null,
        handed: null,
        height: height(t),
        order: row.map((n) => n.key),
        ...marks,
      },
      caption,
    };
  };
  const turned = rotateLeft(OUTER, "n30");
  const wrong = rotateLeft(INNER, "n30");
  const straight = rotateRight(INNER, "n50");
  const fixed = rotateLeft(straight, "n30");
  return [
    {
      label: ko ? "한 번 돌리기" : "One rotation",
      frames: [
        step(
          OUTER,
          { up: "n50", down: "n30" },
          ko
            ? "30 은 오른쪽이 훨씬 깊습니다. 오른쪽 자식 50 을 올리고 30 을 내리려고 합니다."
            : "The right of 30 is much deeper. We want to raise its right child 50 and lower 30.",
        ),
        step(
          OUTER,
          { up: "n50", down: "n30", handed: "n40" },
          ko
            ? "30 은 50 의 왼쪽으로 내려갑니다. 그 자리에는 이미 40 이 있습니다."
            : "30 is to go down to the left of 50. But 40 is already sitting there.",
        ),
        step(
          turned,
          { up: "n50", down: "n30", handed: "n40" },
          ko
            ? "40 은 30 의 오른쪽이 넘겨받습니다. 50 이 떠나 마침 비어 있던 자리입니다."
            : "So 40 is handed to the right of 30, the very place that 50 has just left empty.",
        ),
        step(
          turned,
          {},
          ko
            ? "높이가 4 에서 3 으로 줄었습니다. 차례로 읽은 줄은 하나도 바뀌지 않았습니다."
            : "The height went from 4 to 3. Read in order, nothing has changed.",
        ),
        step(
          OUTER,
          { up: "n30", down: "n50", handed: "n40" },
          ko
            ? "거꾸로 돌리면 처음 모양입니다. 이쪽이 오른쪽 회전, 아까가 왼쪽 회전입니다."
            : "Turned the other way, it is as before. This is a right rotation. The first was a left one.",
        ),
      ],
    },
    {
      label: ko ? "꺾였으면 두 번" : "Bent: two rotations",
      frames: [
        step(
          INNER,
          {},
          ko
            ? "30, 50, 40 이 꺾인 줄로 이어졌습니다. 높이는 3 입니다."
            : "30, 50 and 40 hang in a line with a bend. The height is 3.",
        ),
        step(
          wrong,
          { up: "n50", down: "n30", handed: "n40" },
          ko
            ? "50 을 바로 올려 봅니다. 40 이 30 에게 넘어가 반대로 꺾였을 뿐, 높이는 그대로입니다."
            : "Raise 50 right away. 40 is handed to 30, the bend flips over, and the height stays 3.",
        ),
        step(
          straight,
          { up: "n40", down: "n50" },
          ko
            ? "처음으로 되돌려 이번에는 40 을 먼저 50 위로 올립니다. 줄이 곧게 펴졌습니다."
            : "Back to the start. This time raise 40 above 50 first. Now the line is straight.",
        ),
        step(
          fixed,
          { up: "n40", down: "n30" },
          ko
            ? "그다음 40 을 30 위로 올립니다. 40 이 맨 위로 오고 높이가 2 로 줄었습니다."
            : "Then raise 40 above 30. It ends up on top, and the height is down to 2.",
        ),
      ],
    },
  ];
}

export function describe(s: RotationState): string {
  return `top ${s.spots[0].key}, height ${s.height}, up ${s.up?.slice(1) ?? "-"}, down ${s.down?.slice(1) ?? "-"}, handed over ${s.handed?.slice(1) ?? "-"}, in order ${s.order.join(" ")}`;
}
