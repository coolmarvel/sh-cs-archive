// 배열 하나에 담은 나무 (DSA-004). 번호로 부모와 자식을 찾고, 부모가 자식보다 크지 않다는 규칙만 지킨다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { firstBroken, leftOf, parentOf, rightOf } from "./heap";

/** 힙이다 */
export const HEAP = [1, 3, 2, 7, 4, 5, 6] as const;
/** 힙이 아니다. 3번의 4 가 부모인 1번의 5 보다 작다 */
export const NOT_A_HEAP = [2, 5, 3, 4, 9, 8] as const;

export interface HeapState {
  keys: readonly number[];
  /** 지금 보는 칸 */
  at: number | null;
  /** 거기서 계산해 찾은 칸 */
  found: readonly number[];
  /** 맨 위에 적는 계산 */
  sum: readonly string[];
  /** 규칙을 지키는 것으로 밝혀진 선 (자식의 번호) */
  good: readonly number[];
  /** 규칙을 어긴 선 (자식의 번호) */
  bad: number | null;
}

/** 맨 위에서 at 까지 지나는 칸 */
export function pathDown(at: number): number[] {
  const path = [at];
  while (path[0] > 0) path.unshift(parentOf(path[0]));
  return path;
}

const kids = (i: number, n: number) => [leftOf(i), rightOf(i)].filter((c) => c < n);

export function scenarios(locale: Locale): Scenario<HeapState>[] {
  const ko = locale === "ko";
  const f = (
    keys: readonly number[],
    s: Partial<HeapState>,
    caption: string,
  ): Frame<HeapState> => ({
    state: { keys, at: null, found: [], sum: [], good: [], bad: null, ...s },
    caption,
  });
  const down = pathDown(3);
  const broken = firstBroken(NOT_A_HEAP);
  return [
    {
      label: ko ? "번호로 찾기" : "By number",
      frames: [
        f(
          HEAP,
          {},
          ko
            ? "위의 나무와 아래의 배열은 같은 것입니다. 위에서부터, 왼쪽부터 0번, 1번, 2번입니다."
            : "The tree above and the array below are the same thing: numbers 0, 1, 2 from the top, left to right.",
        ),
        f(
          HEAP,
          { at: 1, found: kids(1, HEAP.length), sum: ["2 × 1 + 1 = 3", "2 × 1 + 2 = 4"] },
          ko
            ? "1번의 자식은 어디 있을까요? 두 배에 1 을 더한 3번과 2 를 더한 4번입니다."
            : "Where are the children of number 1? Twice the number plus 1, and twice the number plus 2.",
        ),
        f(
          HEAP,
          { at: 5, found: [parentOf(5)], sum: ["(5 - 1) ÷ 2 = 2"] },
          ko
            ? "거꾸로도 됩니다. 5번의 부모는 1 을 빼고 2 로 나눈 2번입니다."
            : "It works the other way too. The parent of number 5: subtract 1 and halve, which gives 2.",
        ),
        f(
          HEAP,
          { at: 6, found: [parentOf(6)], sum: ["(6 - 1) ÷ 2 = 2.5", ko ? "버려서 2" : "cut to 2"] },
          ko
            ? "6번은 2.5 가 나옵니다. 소수점 아래를 버리면 역시 2번입니다."
            : "Number 6 gives 2.5. Drop the part after the point, and it is 2 again.",
        ),
      ],
    },
    {
      label: ko ? "규칙 하나" : "One rule",
      frames: [
        f(
          HEAP,
          { at: 0, found: kids(0, HEAP.length), good: kids(0, HEAP.length) },
          ko
            ? "힙의 규칙은 하나입니다. 부모는 자식보다 크지 않습니다. 1 은 3 보다도 2 보다도 작습니다."
            : "A heap has one rule: no parent is larger than its children. 1 is smaller than 3 and 2.",
        ),
        f(
          HEAP,
          { at: 3, found: down.slice(0, -1), good: down.slice(1) },
          ko
            ? "그래서 아래로 내려가는 길에서 값이 작아지는 법이 없습니다. 1, 3, 7 입니다."
            : "So the way down never gets smaller: 1, 3, 7.",
        ),
        f(
          HEAP,
          { at: 0, good: HEAP.map((_, i) => i).slice(1) },
          ko
            ? "어느 길이든 맨 위에서 시작하니, 가장 작은 값은 반드시 0번에 있습니다."
            : "Every way starts at the top, so the smallest value is always at number 0.",
        ),
        f(
          HEAP,
          { found: [1, 2] },
          ko
            ? "나란히 있는 3 과 2 의 차례는 정하지 않습니다. 배열로 보면 정렬되어 있지 않습니다."
            : "The order of 3 and 2, side by side, is left open. As an array, it is not sorted.",
        ),
      ],
    },
    {
      label: ko ? "힙일까, 아닐까" : "Heap or not",
      frames: [
        f(
          NOT_A_HEAP,
          {},
          ko
            ? "2, 5, 3, 4, 9, 8 은 힙일까요? 부모와 자식만 견주면 됩니다."
            : "Is 2, 5, 3, 4, 9, 8 a heap? Compare parents with children, and nothing else.",
        ),
        f(
          NOT_A_HEAP,
          { at: 0, found: kids(0, NOT_A_HEAP.length), good: [1, 2] },
          ko
            ? "0번의 2 는 자식인 5 와 3 보다 작습니다. 여기는 괜찮습니다."
            : "The 2 at number 0 is smaller than its children 5 and 3. All is well here.",
        ),
        f(
          NOT_A_HEAP,
          { at: parentOf(broken), found: [broken], good: [1, 2], bad: broken },
          ko
            ? "1번의 5 아래에 4 가 있습니다. 자식이 더 작으니 힙이 아닙니다."
            : "Below the 5 at number 1 there is a 4. The child is smaller, so this is not a heap.",
        ),
        f(
          [2, 4, 3, 5, 9, 8],
          { at: 1, found: [3], good: [1, 2, 3, 4, 5] },
          ko
            ? "5 와 4 만 서로 바꾸면 힙이 됩니다. 다른 곳은 그대로입니다."
            : "Swap just the 5 and the 4, and it is a heap. Nothing else has to change.",
        ),
      ],
    },
  ];
}

export function describe(s: HeapState): string {
  const at = s.at === null ? "" : `, looking at ${s.at} (${s.keys[s.at]})`;
  const found = s.found.length ? `, related ${s.found.join(" ")}` : "";
  const bad = s.bad === null ? "" : `, broken at ${s.bad}`;
  return `heap array ${s.keys.join(" ")}${at}${found}, good links ${s.good.length}${bad}`;
}
