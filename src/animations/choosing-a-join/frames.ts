// 조인 방법 고르기 (DB-010): 줄 수에 따라 갈리는 세 방법, 통계로 하는 어림, 어림이 틀릴 때.
// 모든 수는 PostgreSQL 19.0 에서 잰 값이다. 손님 10만 명, 주문 100만 건, 일꾼 하나, 작업 메모리 4MB, 표는 메모리에 올린 뒤.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export const WAYS = ["loop", "merge", "hash"] as const;
export type Way = (typeof WAYS)[number];

export const SIZES = [10, 10_000, 1_000_000] as const;
export type Size = (typeof SIZES)[number];

/** 주문 몇 건을 손님과 이은 시간(ms). 방법을 하나씩만 쓰게 해 여러 번 잰 가운데 가장 빠른 값 */
export const TIMES: Record<Size, Record<Way, number>> = {
  10: { loop: 0.03, merge: 11, hash: 17 },
  10_000: { loop: 25, merge: 18, hash: 21 },
  1_000_000: { loop: 1607, merge: 784, hash: 396 },
};

/** 번호가 10만 이하인 주문을 손님과 이을 때: 어림한 줄 수와 실제, 어림한 비용, 나중에 잰 시간(ms) */
export const PLAN: {
  guess: number;
  real: number;
  cost: Record<Way, number>;
  ms: Record<Way, number>;
} = {
  guess: 98_559,
  real: 100_000,
  cost: { loop: 30_402, merge: 18_173, hash: 8_175 },
  ms: { loop: 202, merge: 83, hash: 54 },
};

/** 오늘의 주문 1만 건과 문의 1만 건을 이을 때. 통계가 어제 것이면, 새로 내면 */
export const STALE = {
  old: { guess: 1, way: "loop" as Way, ms: 11_938 },
  fresh: { guess: 10_000, way: "hash" as Way, ms: 3.4 },
  real: 10_000,
} as const;

export const cheapest = (t: Record<Way, number>): Way =>
  WAYS.reduce((a, b) => (t[b] < t[a] ? b : a));

export type ChooseState =
  | { view: "race"; size: Size | 0 }
  | {
      view: "plan";
      /** 0 통계, 1 줄 수 어림, 2 비용 셈, 3 고름, 4 돌려서 잰 시간 */
      step: 0 | 1 | 2 | 3 | 4;
    }
  | {
      view: "stale";
      /** 0 시작, 1 어림과 고른 방법, 2 걸린 시간, 3 통계를 새로 낸 뒤 */
      step: 0 | 1 | 2 | 3;
    };

export function scenarios(locale: Locale): Scenario<ChooseState>[] {
  const ko = locale === "ko";
  const f = (state: ChooseState, caption: string): Frame<ChooseState> => ({ state, caption });
  const plan = (step: 0 | 1 | 2 | 3 | 4): ChooseState => ({ view: "plan", step });
  const stale = (step: 0 | 1 | 2 | 3): ChooseState => ({ view: "stale", step });
  return [
    {
      label: ko ? "몇 줄을 이을까" : "How many rows",
      frames: [
        f(
          { view: "race", size: 0 },
          ko
            ? "손님 10만 명의 표에 주문을 잇습니다. 주문의 수를 바꿔 가며 세 방법의 시간을 쟀습니다."
            : "We join orders with 100,000 customers and time all three ways for different numbers of orders.",
        ),
        f(
          { view: "race", size: 10 },
          ko
            ? "열 건이면 중첩 루프가 훨씬 빠릅니다. 열 번만 찾으면 되고, 나머지 손님은 읽지 않습니다."
            : "For ten orders the nested loop wins by far. Ten lookups, and the other customers stay unread.",
        ),
        f(
          { view: "race", size: 10_000 },
          ko
            ? "1만 건이면 셋이 비슷합니다. 하나씩 찾는 일이 표를 다 읽는 일만큼 불어났습니다."
            : "For 10,000 the three are close. One lookup at a time now costs as much as reading it all.",
        ),
        f(
          { view: "race", size: 1_000_000 },
          ko
            ? "100만 건이면 해시 조인이 가장 빠릅니다. 중첩 루프는 주문을 한 줄씩 들고 100만 번을 되풀이합니다."
            : "For a million the hash join is fastest. The nested loop still goes through the orders one at a time.",
        ),
      ],
    },
    {
      label: ko ? "돌려 보지 않고 고르기" : "Choosing without trying",
      frames: [
        f(
          plan(0),
          ko
            ? "번호가 10만 이하인 주문을 손님과 잇습니다. 데이터베이스는 돌려 보는 대신 통계를 봅니다."
            : "We join the orders numbered up to 100,000. Rather than try, the database looks at statistics.",
        ),
        f(
          plan(1),
          ko
            ? "통계를 보고 98,559줄이라고 어림했습니다. 실제는 10만 줄이니 꽤 가깝습니다."
            : "From the statistics it guesses 98,559 orders. There are 100,000, so that is close.",
        ),
        f(
          plan(2),
          ko
            ? "그 줄 수로 방법마다 비용을 셈합니다. 비용은 시간이 아니라 서로 견주려고 매긴 점수입니다."
            : "From that it works out a cost for each way. A cost is not a time, just a score to compare.",
        ),
        f(
          plan(3),
          ko
            ? "가장 적은 해시 조인을 고릅니다. 여기까지 조인은 하나도 돌리지 않았습니다."
            : "The lowest is the hash join, so that is the choice. Not a single join has been run so far.",
        ),
        f(
          plan(4),
          ko
            ? "셋을 모두 돌려 재어 보았습니다. 해시 조인이 정말 가장 빨랐습니다. 이번 어림은 맞았습니다."
            : "We then ran all three to check. The hash join really was the fastest. The guess was right.",
        ),
      ],
    },
    {
      label: ko ? "어림이 틀리면" : "When the guess is wrong",
      frames: [
        f(
          stale(0),
          ko
            ? "오늘의 주문과 문의를 손님 번호로 잇습니다. 1만 건씩이고, 색인은 날짜에만, 통계는 어제 것입니다."
            : "We join today's orders with today's calls, 10,000 of each. Only the day is indexed; the statistics are a day old.",
        ),
        f(
          stale(1),
          ko
            ? "이 통계에 적힌 날은 어제까지 백 일뿐입니다. 거기 없는 오늘은 한 줄로 어림해 중첩 루프를 고릅니다."
            : "The statistics list only the 100 days up to yesterday. Today is missing: one row each, so a nested loop is chosen.",
        ),
        f(
          stale(2),
          ko
            ? "실제로는 1만 줄마다 1만 줄을 훑습니다. 1억 번 견주느라 12초가 걸렸습니다."
            : "In fact it scans 10,000 rows for each of 10,000. A hundred million comparisons: 12 seconds.",
        ),
        f(
          stale(3),
          ko
            ? "통계를 새로 내자 1만 줄로 어림하고 해시 조인을 골랐습니다. 0.003초 만에 끝났습니다."
            : "With new statistics the guess is 10,000, and the choice a hash join. It took 0.003 seconds.",
        ),
      ],
    },
  ];
}

export function describe(s: ChooseState): string {
  if (s.view === "race")
    return s.size ? `race ${s.size} | fastest ${cheapest(TIMES[s.size])}` : "race -";
  if (s.view === "plan") return `plan ${s.step}${s.step >= 3 ? ` | ${cheapest(PLAN.cost)}` : ""}`;
  return `stale ${s.step}`;
}
