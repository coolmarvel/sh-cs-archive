// 같은 문제를 몇 번이나 푸나 (DSA-008). 계단의 답을 마지막 걸음으로 나누고, 물음이 갈라져 내려가는 모습과 늘어나는 수를 본다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { TOP, asks, countAsks, ways } from "./stairs";

export type SplitState =
  | {
      view: "stairs";
      /** 지금 나누는 칸. 없으면 0 */
      split: number;
      /** 답을 적은 칸 */
      known: readonly number[];
      /** 이번에 답을 적은 칸 */
      fresh: readonly number[];
    }
  | {
      view: "tree";
      /** 몇 단까지 물었나. fresh 는 이번에 새로 물은 맨 위의 단 */
      depth: number;
      fresh: number;
      mark: "none" | "same" | "first";
      asked: number;
    }
  | { view: "grow"; rows: readonly { n: number; asked: number }[] };

const ALL = asks(TOP);
export const askedTo = (depth: number) => ALL.filter((a) => a.path.length <= depth).length;
const DEEPEST = Math.max(...ALL.map((a) => a.path.length));

/** 왼쪽부터 끝까지 내려가며 물을 때, 같은 칸 수를 처음 물은 물음인가 */
export const isFirst = (path: string) => {
  const me = ALL.find((a) => a.path === path)!;
  return ALL.find((a) => a.n === me.n) === me;
};
export const timesAsked = (n: number) => ALL.filter((a) => a.n === n).length;

const SIZES = [10, 20, 30, 40];

export function scenarios(locale: Locale): Scenario<SplitState>[] {
  const ko = locale === "ko";
  const f = (state: SplitState, caption: string): Frame<SplitState> => ({ state, caption });
  const stairs = (split: number, known: number[], fresh: number[]): SplitState => ({
    view: "stairs",
    split,
    known,
    fresh,
  });
  const tree = (
    depth: number,
    mark: "none" | "same" | "first" = "none",
    fresh = depth,
  ): SplitState => ({
    view: "tree",
    depth,
    fresh,
    mark,
    asked: askedTo(depth),
  });
  const grow = (k: number): SplitState => ({
    view: "grow",
    rows: SIZES.slice(0, k).map((n) => ({ n, asked: countAsks(n) })),
  });
  return [
    {
      label: ko ? "마지막 걸음으로 나누면" : "By the last step",
      frames: [
        f(
          stairs(0, [], []),
          ko
            ? "계단 여섯 칸을 한 번에 한 칸이나 두 칸씩 오릅니다. 오르는 방법은 몇 가지일까요?"
            : "Six stairs, taken one or two at a time. How many ways are there to climb them?",
        ),
        f(
          stairs(6, [], []),
          ko
            ? "6칸에 닿는 마지막 걸음은 둘뿐입니다. 5칸에서 한 칸, 아니면 4칸에서 두 칸입니다."
            : "The last step onto stair 6 is one of two: from stair 5, or a double one from stair 4.",
        ),
        f(
          stairs(5, [], []),
          ko
            ? "그래서 6칸의 답은 5칸과 4칸의 답을 더한 것입니다. 5칸도 똑같이 나눕니다."
            : "So the answer for 6 is the answers for 5 and 4 added up. And 5 splits the same way.",
        ),
        f(
          stairs(0, [1, 2], [1, 2]),
          ko
            ? "1칸은 한 가지, 2칸은 '한 칸씩' 과 '한 번에' 의 두 가지입니다. 여기서 멈춥니다."
            : "One stair has one way. Two have two: one by one, or both at once. Here we stop splitting.",
        ),
        f(
          stairs(0, [1, 2, 3, 4], [3, 4]),
          ko
            ? "이제 올라오며 더합니다. 3칸은 2 + 1 = 3, 4칸은 3 + 2 = 5 가지입니다."
            : "Now we add on the way up. Stair 3 has 2 + 1 = 3 ways, and stair 4 has 3 + 2 = 5.",
        ),
        f(
          stairs(0, [1, 2, 3, 4, 5, 6], [5, 6]),
          ko
            ? "5칸은 5 + 3 = 8, 6칸은 8 + 5 = 13 가지입니다."
            : "Stair 5 has 5 + 3 = 8 ways, and stair 6 has 8 + 5 = 13.",
        ),
      ],
    },
    {
      label: ko ? "묻고 또 물으면" : "Asking on and on",
      frames: [
        f(
          tree(0),
          ko
            ? "이번에는 위에서부터 물어 내려갑니다. 상자의 숫자는 칸 수입니다."
            : "Now we ask from the top down. The number in a box is how many stairs we ask about.",
        ),
        f(
          tree(1),
          ko
            ? "6칸의 답을 알려면 5칸과 4칸의 답을 물어야 합니다."
            : "To answer for 6 stairs, we have to ask about 5 and 4.",
        ),
        f(
          tree(2),
          ko
            ? "5칸은 4칸과 3칸을, 4칸은 3칸과 2칸을 묻습니다. 같은 물음이 벌써 또 나왔습니다."
            : "5 asks about 4 and 3, and 4 asks about 3 and 2. Already the same questions come back.",
        ),
        f(
          tree(DEEPEST, "none", 3),
          ko
            ? "1칸과 2칸이 나올 때까지 내려가면 모두 열다섯 번 묻습니다."
            : "Going down until only 1 and 2 are left takes fifteen questions in all.",
        ),
        f(
          tree(DEEPEST, "same"),
          ko
            ? "4칸은 두 번, 3칸은 세 번 물었습니다. 답이 늘 같은데 그때마다 처음부터 셈했습니다."
            : "We asked about 4 twice and 3 three times. The answers never change, but we redo the work.",
        ),
        f(
          tree(DEEPEST, "first"),
          ko
            ? "왼쪽부터 끝까지 내려가며 물으면 초록만 처음 묻는 것입니다. 여섯뿐이고, 아홉은 되물은 것입니다."
            : "Asking down the left side first, only the green ones are new. Six differ. The other nine are repeats.",
        ),
      ],
    },
    {
      label: ko ? "칸이 늘면" : "More stairs",
      frames: [
        f(
          grow(1),
          ko
            ? "10칸이면 109번 묻습니다. 서로 다른 물음은 1칸부터 10칸까지 열 가지입니다."
            : "With 10 stairs, we ask 109 times. Only ten of the questions differ, from 1 to 10.",
        ),
        f(
          grow(2),
          ko
            ? "20칸이면 1만 3천 번이 넘습니다. 서로 다른 물음은 스무 가지입니다."
            : "With 20 stairs, it is more than 13,000. Twenty of them differ.",
        ),
        f(
          grow(3),
          ko
            ? "30칸이면 166만 번입니다. 열 칸이 늘 때마다 123배쯤 됩니다."
            : "With 30, it is 1.66 million. Every ten stairs more make it about 123 times as many.",
        ),
        f(
          grow(4),
          ko
            ? "40칸이면 2억 번이 넘습니다. 그런데 서로 다른 물음은 마흔 가지뿐입니다."
            : "With 40, it is more than 200 million. And still only forty of the questions differ.",
        ),
      ],
    },
  ];
}

export function describe(s: SplitState): string {
  if (s.view === "stairs")
    return `split ${s.split} | ${s.known.map((n) => `${n}:${ways(n)}`).join(" ") || "-"}`;
  if (s.view === "tree") return `asked ${s.asked} to depth ${s.depth} | ${s.mark}`;
  return s.rows.map((r) => `${r.n}:${r.asked}`).join(" ");
}
