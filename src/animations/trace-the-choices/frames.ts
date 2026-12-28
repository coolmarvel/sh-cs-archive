// 표에서 고른 것 되짚기 (DSA-008). 배낭 표를 거꾸로 읽기, 마지막 동전을 적어 두고 따라가기, 똑같이 좋은 답이 여럿일 때.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { COINS, PRICE, fewest } from "../coin-change/coins";
import { ITEMS, LIMIT, trace } from "../knapsack-01/bag";

export type Spot = readonly [number, number];

export type TraceState =
  | {
      view: "bag";
      /** 지금 보는 칸 */
      at: Spot;
      /** 지나온 칸 */
      been: readonly Spot[];
      /** 짐마다: 담았나, 안 담았나, 아직 모르나 */
      taken: readonly (boolean | null)[];
      /** 바로 위 칸과 견주는 중인가 */
      compare: boolean;
    }
  | {
      view: "coins";
      coins: readonly number[];
      price: number;
      /** 지나온 금액. 맨 뒤가 지금 */
      path: readonly number[];
      /** 칸마다 똑같이 좋은 마지막 동전을 모두 적었나 */
      all: boolean;
      /** 보이는 답 */
      answers: readonly (readonly number[])[];
      /** 똑같이 좋은데 이 표로는 찾지 못하는 답 */
      missed: readonly (readonly number[])[];
    };

/** 똑같이 좋은 답이 있는 동전 */
export const TIE = { coins: [1, 3, 5], price: 6 } as const;

/** 금액마다 가장 적은 수가 되는 마지막 동전을 모두 */
export function lastCoins(coins: readonly number[], upTo: number): number[][] {
  const { count } = fewest(coins, upTo);
  return count.map((n, price) =>
    price === 0 || n === null ? [] : coins.filter((c) => c <= price && count[price - c] === n - 1),
  );
}

/** 가장 적은 동전으로 내는 방법을 모두. 놓은 차례만 다른 것은 하나로 친다 */
export function everyAnswer(coins: readonly number[], price: number): number[][] {
  const last = lastCoins(coins, price);
  const go = (left: number): number[][] =>
    left === 0 ? [[]] : last[left].flatMap((c) => go(left - c).map((rest) => [...rest, c]));
  const seen = new Map(go(price).map((x) => [[...x].sort((a, b) => b - a).join("+"), x] as const));
  return [...seen.keys()].map((k) => k.split("+").map(Number));
}

/** 되짚으며 지나는 금액 */
export function path(coins: readonly number[], price: number): number[] {
  const { last } = fewest(coins, price);
  const seen = [price];
  for (let left = price; left > 0;) {
    left -= last[left]!;
    seen.push(left);
  }
  return seen;
}

const STEPS = trace(ITEMS, LIMIT).steps;
const SPOTS: Spot[] = STEPS.map((s) => [s.row, s.room]);

export function scenarios(locale: Locale): Scenario<TraceState>[] {
  const ko = locale === "ko";
  const f = (state: TraceState, caption: string): Frame<TraceState> => ({ state, caption });
  /** n 번째 칸을 보는 중. known 이면 그 짐을 담았는지 알아냈다 */
  const bag = (n: number, known: boolean): TraceState => ({
    view: "bag",
    at: SPOTS[n],
    been: SPOTS.slice(0, n),
    taken: ITEMS.map((_, i) => {
      const k = STEPS.findIndex((s) => s.row === i + 1);
      return k < n || (k === n && known) ? STEPS[k].took : null;
    }),
    compare: known,
  });
  const walk = (
    coins: readonly number[],
    price: number,
    n: number,
    answers: readonly (readonly number[])[] = [],
    all = false,
    missed: readonly (readonly number[])[] = [],
  ): TraceState => ({
    view: "coins",
    coins,
    price,
    path: path(coins, price).slice(0, n),
    all,
    answers,
    missed,
  });
  return [
    {
      label: ko ? "담은 짐 찾기" : "Which items",
      frames: [
        f(
          bag(0, false),
          ko
            ? "가장 큰 값 17 은 알았는데 무엇을 담았는지는 적지 않았습니다. 이 칸부터 거꾸로 읽습니다."
            : "We know the best value is 17, but not what is in the bag. We read back from this cell.",
        ),
        f(
          bag(0, true),
          ko
            ? "바로 위 칸은 15 입니다. C 를 쓰기 전과 값이 다르니 C 를 담은 것입니다."
            : "The cell just above says 15. C made a difference, so C is in the bag.",
        ),
        f(
          bag(1, true),
          ko
            ? "C 의 4kg 을 빼고 B 줄의 2kg 칸으로 갑니다. 위와 같은 8 이라 B 는 담지 않았습니다."
            : "Minus 4 kg for C, we go to 2 kg in row B. It is 8, just as above, so B was left out.",
        ),
        f(
          bag(2, true),
          ko
            ? "B 는 빠졌으니 무게는 그대로 2kg 입니다. A 줄의 8 은 위의 0 과 달라 A 를 담았습니다."
            : "B took no weight, so we stay at 2 kg. In row A, 8 differs from the 0 above. A is in.",
        ),
      ],
    },
    {
      label: ko ? "쓴 동전 찾기" : "Which coins",
      frames: [
        f(
          walk(COINS, PRICE, 1),
          ko
            ? "윗줄은 동전 수이고, 아랫줄에는 그때 마지막에 놓은 동전을 적어 뒀습니다. 8원에서 시작합니다."
            : "The upper row counts coins. In the lower row we noted the last coin placed. We start at 8.",
        ),
        f(
          walk(COINS, PRICE, 2),
          ko
            ? "8원의 마지막 동전은 4원입니다. 8 에서 4 를 빼고 4원 칸으로 갑니다."
            : "The last coin for 8 was a 4. We take it off and go to amount 4.",
        ),
        f(
          walk(COINS, PRICE, 3, [[4, 4]]),
          ko
            ? "4원의 마지막 동전도 4원입니다. 0원에 닿았으니 끝입니다. 4원 둘을 썼습니다."
            : "The last coin for 4 was a 4 too. We are at 0, so that is all: two 4s.",
        ),
        f(
          walk(COINS, 7, 4, [[1, 1, 5]]),
          ko
            ? "같은 표로 7원도 읽습니다. 7, 6, 5, 0원을 지나며 1원, 1원, 5원을 얻습니다."
            : "The same table answers 7. We pass 7, 6, 5 and 0, and pick up a 1, a 1 and a 5.",
        ),
      ],
    },
    {
      label: ko ? "똑같이 좋은 답" : "Equally good answers",
      frames: [
        f(
          walk(TIE.coins, TIE.price, 1),
          ko
            ? "1, 3, 5원으로 6원을 냅니다. 5 + 1 도 두 개, 3 + 3 도 두 개입니다."
            : "Now we pay 6 with 1s, 3s and 5s. 5 + 1 takes two coins, and so does 3 + 3.",
        ),
        f(
          walk(TIE.coins, TIE.price, 3, [[1, 5]]),
          ko
            ? "작은 동전부터 견주고 더 적을 때만 고쳐서 1원이 적혔습니다. 읽으면 1원과 5원입니다."
            : "Smaller coins went first and only a better one replaced them, so 1 stayed: 1 and 5.",
        ),
        f(
          walk(TIE.coins, TIE.price, 1, [[1, 5]], false, [[3, 3]]),
          ko
            ? "3 + 3 은 이 표로 찾을 수 없습니다. 6원 칸에 마지막 동전을 하나만 적었기 때문입니다."
            : "This table cannot show us 3 + 3. The cell for 6 has room for only one last coin.",
        ),
        f(
          walk(TIE.coins, TIE.price, 1, everyAnswer(TIE.coins, TIE.price), true),
          ko
            ? "똑같이 좋은 동전을 모두 적으면 둘 다 나옵니다. 6원에는 1, 3, 5, 4원에는 1, 3 을 적습니다."
            : "Note every equally good coin and both turn up: 1, 3 and 5 for 6, and 1 and 3 for 4.",
        ),
      ],
    },
  ];
}

export function describe(s: TraceState): string {
  if (s.view === "bag")
    return `at ${s.at.join(",")} | ${s.taken.map((t, i) => `${ITEMS[i].name}:${t === null ? "?" : t ? "in" : "out"}`).join(" ")}`;
  return `${s.price} with ${s.coins.join(",")} | ${s.path.join(" ")} | ${s.answers.map((a) => a.join("+")).join(" or ") || "-"}${s.missed.length ? ` | missed ${s.missed.map((a) => a.join("+")).join(" ")}` : ""}`;
}
