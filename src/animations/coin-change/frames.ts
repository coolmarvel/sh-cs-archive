// 무엇을 칸으로 삼을까 (DSA-008). 큰 동전부터 집으면 틀리는 까닭, 마지막 동전으로 나눈 표, 만들 수 없는 금액.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { COINS, PRICE, fewest, largestFirst } from "./coins";

export type CoinState =
  | {
      view: "pick";
      /** 큰 것부터 집은 동전 */
      picked: readonly number[];
      /** 더 나은 답을 보이나 */
      best: readonly number[];
    }
  | {
      view: "table";
      coins: readonly number[];
      /** 여기까지 채웠다 */
      upTo: number;
      wrote: readonly number[];
      /** 견주어 볼 금액. 없으면 0 */
      ask: number;
    };

export const NO_ONE = COINS.filter((c) => c !== 1);

export function scenarios(locale: Locale): Scenario<CoinState>[] {
  const ko = locale === "ko";
  const f = (state: CoinState, caption: string): Frame<CoinState> => ({ state, caption });
  const greedy = largestFirst(COINS, PRICE)!;
  const pick = (n: number, best = false): CoinState => ({
    view: "pick",
    picked: greedy.slice(0, n),
    best: best ? [4, 4] : [],
  });
  const table = (coins: readonly number[], upTo: number, wrote: number[], ask = 0): CoinState => ({
    view: "table",
    coins,
    upTo,
    wrote,
    ask,
  });
  return [
    {
      label: ko ? "큰 것부터 집으면" : "Largest first",
      frames: [
        f(
          pick(0),
          ko
            ? "1원, 4원, 5원짜리가 넉넉히 있습니다. 8원을 가장 적은 동전으로 내려고 합니다."
            : "We have plenty of 1s, 4s and 5s. We want to pay 8 with as few coins as possible.",
        ),
        f(
          pick(1),
          ko
            ? "큰 것부터 집어 봅니다. 5원을 집으면 3원이 남습니다."
            : "Let's take the largest first. A 5 leaves 3 to pay.",
        ),
        f(
          pick(4),
          ko
            ? "3원에는 5원도 4원도 못 씁니다. 1원을 셋 집어 모두 네 개입니다."
            : "Neither a 5 nor a 4 fits into 3. We take three 1s, so four coins in all.",
        ),
        f(
          pick(4, true),
          ko
            ? "4원 둘이면 두 개로 됩니다. 처음에 집은 5원을 무르지 않으니 이 답에 닿지 못합니다."
            : "Two 4s would do. We never take back the 5 we grabbed first, so we cannot get there.",
        ),
      ],
    },
    {
      label: ko ? "마지막 동전으로 나누면" : "By the last coin",
      frames: [
        f(
          table(COINS, 0, [0]),
          ko
            ? "칸마다 그 금액을 만드는 가장 적은 동전 수를 적습니다. 0원은 0개입니다."
            : "Each cell holds the fewest coins that make that amount. Zero takes 0 coins.",
        ),
        f(
          table(COINS, 3, [1, 2, 3]),
          ko
            ? "3원까지는 1원짜리만 쓸 수 있습니다. 앞 칸에 하나씩 더해 1, 2, 3개입니다."
            : "Up to 3, only 1s can be used. Each cell is one more than the last: 1, 2, 3 coins.",
        ),
        f(
          table(COINS, 5, [4, 5]),
          ko
            ? "4원은 4원짜리 하나, 5원은 5원짜리 하나면 됩니다. 0원의 답에 하나를 더한 것입니다."
            : "For 4 a single 4 will do, and for 5 a single 5. That is the answer for 0 plus one.",
        ),
        f(
          table(COINS, 6, [6], 6),
          ko
            ? "6원의 마지막 동전이 1, 4, 5원이면 그 앞은 5, 2, 1원입니다. 적은 쪽 1 에 하나를 더합니다."
            : "If the last coin of 6 is a 1, 4 or 5, before it was 5, 2 or 1. The least, 1, plus one.",
        ),
        f(
          table(COINS, 7, [7], 7),
          ko
            ? "7원은 6, 3, 2원의 답 2, 3, 2 를 견줍니다. 가장 적은 2 에 하나를 더해 3 입니다."
            : "For 7 we compare the answers for 6, 3 and 2: 2, 3 and 2. The least, 2, plus one is 3.",
        ),
        f(
          table(COINS, 8, [8], 8),
          ko
            ? "8원은 3, 1, 3 을 견줍니다. 4원 칸의 1 에 하나를 더해 2 입니다. 4원 둘을 찾았습니다."
            : "For 8 we compare 3, 1 and 3. The 1 at amount 4, plus one, is 2. We found the two 4s.",
        ),
      ],
    },
    {
      label: ko ? "1원짜리가 없으면" : "Without the 1s",
      frames: [
        f(
          table(NO_ONE, 3, [1, 2, 3]),
          ko
            ? "4원과 5원짜리만 있으면 1, 2, 3원은 만들 수 없습니다. 못 만든다고 X 를 적습니다."
            : "With only 4s and 5s, amounts 1, 2 and 3 cannot be made. We mark them with an X.",
        ),
        f(
          table(NO_ONE, 5, [4, 5]),
          ko
            ? "4원과 5원은 0원에서 동전 하나를 놓으면 됩니다. 1개입니다."
            : "4 and 5 are one coin away from 0. One coin each.",
        ),
        f(
          table(NO_ONE, 7, [6, 7], 6),
          ko
            ? "6원은 2원이나 1원에서 와야 하는데 둘 다 X 입니다. 그래서 X 입니다. 7원도 그렇습니다."
            : "6 would have to come from 2 or 1, and both are X. So 6 is X, and so is 7.",
        ),
        f(
          table(NO_ONE, 8, [8], 8),
          ko
            ? "8원은 4원의 1 에 하나를 더해 2 입니다. 3원은 X 라 견주지 않습니다."
            : "8 is the 1 at amount 4 plus one: 2 coins. 3 is an X, so it is left out.",
        ),
      ],
    },
  ];
}

export function describe(s: CoinState): string {
  if (s.view === "pick")
    return `picked ${s.picked.join("+") || "-"} of ${PRICE}${s.best.length ? ` | better ${s.best.join("+")}` : ""}`;
  const { count } = fewest(s.coins, s.upTo);
  return `coins ${s.coins.join(",")} | ${count.map((n) => n ?? "X").join(" ")}`;
}
