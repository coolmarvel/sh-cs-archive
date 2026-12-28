// 기준으로 가르기 (DSA-005). 한쪽에서 훑는 법, 양 끝에서 좁혀 오는 법, 같은 값이 많을 때의 세 무리.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { cardsOf, nameOf, type Card } from "../insertion-sort/cards";
import { partitionLast, partitionThree, partitionTwoEnds } from "./partition";

export const ONE_SIDE = [7, 2, 9, 4, 1, 5] as const;
export const TWO_ENDS = [5, 7, 2, 9, 4, 1] as const;
export const MANY_TIES = [5, 8, 5, 2, 5, 9, 5] as const;

/**
 * pivot 기준, small 작은 무리, large 큰 무리, notless 기준과 같은 것이 섞인 큰 무리,
 * same 같은 무리, home 제자리가 정해진 것, rest 아직 안 본 것
 */
export type Group = "pivot" | "small" | "large" | "notless" | "same" | "home" | "rest";

export interface PartitionState {
  line: readonly Card[];
  groups: readonly Group[];
  /** 방금 맞바꾼 카드들 */
  swapped: readonly string[];
  /** 양 끝에서 걸어온 손가락이 멈춘 칸 */
  hands: { left: number; right: number } | null;
  /** 기준과 견준 횟수 */
  count: number | null;
}

export function scenarios(locale: Locale): Scenario<PartitionState>[] {
  const ko = locale === "ko";
  const f = (
    line: readonly Card[],
    groups: readonly Group[],
    caption: string,
    s: Partial<PartitionState> = {},
  ): Frame<PartitionState> => ({
    state: { line, groups, swapped: [], hands: null, count: null, ...s },
    caption,
  });

  // 한쪽에서 훑기: k 번째 칸까지 본 모습
  const a = partitionLast(cardsOf(ONE_SIDE));
  const seen = (k: number, caption: string) => {
    const step = a.steps[k];
    const groups = step.line.map((_, i): Group =>
      i === step.line.length - 1
        ? "pivot"
        : i < step.small
          ? "small"
          : i <= step.seen
            ? "large"
            : "rest",
    );
    const swapped = step.swapped ? step.swapped.map((i) => step.line[i].id) : [];
    return f(step.line, groups, caption, { swapped, count: k + 1 });
  };
  const aDone = a.line.map((_, i): Group => (i < a.at ? "small" : i === a.at ? "home" : "large"));

  // 양 끝에서
  const start = cardsOf(TWO_ENDS);
  const b = partitionTwoEnds(start);
  const both = (line: readonly Card[], left: number, right: number) =>
    line.map((_, i): Group =>
      i === 0 ? "pivot" : i < left ? "small" : i > right ? "large" : "rest",
    );
  const bDone = b.line.map((_, i): Group => (i < b.at ? "small" : i === b.at ? "home" : "large"));

  // 세 무리
  const ties = cardsOf(MANY_TIES);
  const c = partitionThree(ties);
  const three = (k: number, caption: string) => {
    const step = c.steps[k];
    const groups = step.line.map((_, i): Group =>
      i < step.lt ? "small" : i < step.next ? "same" : i >= step.gt ? "large" : "rest",
    );
    return f(step.line, groups, caption, { swapped: [step.card] });
  };
  const cDone = c.line.map((_, i): Group => (i < c.lt ? "small" : i < c.gt ? "home" : "large"));

  return [
    {
      label: ko ? "한쪽에서" : "From one side",
      frames: [
        f(
          cardsOf(ONE_SIDE),
          ONE_SIDE.map((_, i) => (i === ONE_SIDE.length - 1 ? "pivot" : "rest")),
          ko
            ? "맨 끝의 5 를 기준으로 고릅니다. 5 보다 작은 것을 앞으로 모으려 합니다."
            : "The 5 at the end is our pivot. We want everything smaller than 5 at the front.",
          { count: 0 },
        ),
        seen(
          0,
          ko
            ? "앞에서부터 하나씩 5 와 견줍니다. 7 은 작지 않으니 그 자리에 둡니다."
            : "One by one, from the front, we compare with 5. The 7 is not smaller, so it stays.",
        ),
        seen(
          1,
          ko
            ? "2 는 작습니다. 큰 무리의 맨 앞에 있는 7 과 맞바꿉니다."
            : "The 2 is smaller. It swaps with the 7, the first of the larger group.",
        ),
        seen(
          3,
          ko
            ? "9 는 그대로 두고, 작은 4 는 또 큰 무리의 맨 앞인 7 과 맞바꿉니다."
            : "The 9 stays. The 4 is smaller and again swaps with the first of the larger group, the 7.",
        ),
        seen(
          4,
          ko
            ? "1 은 9 와 맞바꿉니다. 작은 무리가 셋, 큰 무리가 둘입니다."
            : "The 1 swaps with the 9. Now there are three in the smaller group and two in the larger.",
        ),
        f(
          a.line,
          aDone,
          ko
            ? "기준 5 를 큰 무리의 맨 앞인 7 과 맞바꿉니다. 5 는 정렬된 뒤에도 이 자리입니다."
            : "The pivot swaps with the first of the larger group, the 7. This is where the 5 stays for good.",
          { swapped: [a.pivot.id], count: a.compares },
        ),
      ],
    },
    {
      label: ko ? "양 끝에서" : "From both ends",
      frames: [
        f(
          start,
          both(start, 0, start.length),
          ko
            ? "이번에는 맨 앞의 5 가 기준입니다. 양 끝에서 안쪽으로 한 칸씩 걸어옵니다."
            : "Now the 5 at the front is the pivot. We walk inward from both ends, one cell at a time.",
        ),
        f(
          start,
          both(start, 1, start.length - 1),
          ko
            ? "왼쪽은 작지 않은 7 에서, 오른쪽은 크지 않은 1 에서 멈춥니다. 서로 있을 자리가 바뀌었습니다."
            : "On the left we stop at 7, not smaller. On the right at 1, not larger. Each is on the wrong side.",
          { hands: { left: 1, right: 5 } },
        ),
        f(
          b.steps[0].line,
          both(b.steps[0].line, 2, 4),
          ko ? "둘을 맞바꾸고 계속 걷습니다." : "The two swap, and we walk on.",
          {
            hands: { left: 1, right: 5 },
            swapped: [b.steps[0].line[1].id, b.steps[0].line[5].id],
          },
        ),
        f(
          b.steps[1].line,
          both(b.steps[1].line, 4, 3),
          ko
            ? "다음에는 9 와 4 에서 멈춰 또 맞바꿉니다. 한 걸음 더 가면 둘이 엇갈립니다."
            : "The next stops are 9 and 4, and they swap too. One more step, and the two sides cross.",
          {
            hands: { left: 3, right: 4 },
            swapped: [b.steps[1].line[3].id, b.steps[1].line[4].id],
          },
        ),
        f(
          b.line,
          bDone,
          ko
            ? "기준 5 를 작은 무리의 맨 끝인 4 와 맞바꾸면 끝입니다. 5 가 제자리에 왔습니다."
            : "The pivot swaps with the last of the smaller group, the 4. The 5 is in its place.",
          { swapped: [b.pivot.id] },
        ),
      ],
    },
    {
      label: ko ? "같은 값이 많으면" : "Many equal values",
      frames: [
        f(
          ties,
          ties.map((_, i) => (i === 0 ? "same" : "rest")),
          ko
            ? "일곱 장 가운데 넷이 5 입니다. 작은 것, 같은 것, 큰 것의 세 무리로 가릅니다."
            : "Four of these seven cards are 5s. We make three groups: smaller, equal and larger.",
        ),
        three(
          0,
          ko
            ? "8 은 큽니다. 맨 뒤의 5 와 맞바꿔 큰 무리에 넣습니다."
            : "The 8 is larger. It swaps with the 5 at the very end and joins the larger group.",
        ),
        three(
          3,
          ko
            ? "5 둘은 그대로 두고, 작은 2 는 같은 무리의 맨 앞과 맞바꿉니다."
            : "Two 5s stay where they are. The 2 is smaller and swaps with the first of the equal group.",
        ),
        three(
          c.steps.length - 1,
          ko
            ? "5 하나는 그대로 두고, 9 는 큰 무리 바로 앞에 있으니 그 자리에서 넣습니다."
            : "One more 5 stays. The 9 is right in front of the larger group and joins it where it is.",
        ),
        f(
          c.line,
          cDone,
          ko
            ? "가운데의 5 넷은 모두 제자리입니다. 양쪽만 다시 가르면 됩니다."
            : "All four 5s in the middle are in their final places. Only the two sides are left to do.",
        ),
      ],
    },
  ];
}

export function describe(s: PartitionState): string {
  const parts = s.line.map((c, i) => `${nameOf(c)} ${s.groups[i]}`).join(", ");
  const hands = s.hands ? `, stopped at cells ${s.hands.left} and ${s.hands.right}` : "";
  const swapped = s.swapped.length ? ", some just moved" : "";
  return `${parts}${hands}${swapped}${s.count === null ? "" : `, ${s.count} compared`}`;
}
