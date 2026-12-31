// 같은 문장, 다른 값 (DB-011): 값마다 알맞은 계획이 다르다. 미리 준비한 문장은 여섯 번째부터 계획 하나를 돌려 쓸 수 있고, 그것이 이로울 때와 해로울 때가 있다.
// 어느 계획을 쓸지는 비용을 견주어 여기서 정하고, 줄 수와 비용과 시간은 PostgreSQL 19.0 으로 잰 것이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const ROWS = 1_000_000;
/** 가게의 가짓수로 통계가 짐작한 것 */
export const KINDS = 35_928;
/** 값을 모른 채 짜면 온 줄을 가짓수로 나눈다 */
export const averageGuess = Math.round(ROWS / KINDS);
export const SHOPS = [
  { id: "big", guess: 304_233, real: 300_134, plan: "Hash Join" },
  { id: "small", guess: 19, real: 9, plan: "Nested Loop" },
  { id: "any", guess: averageGuess, plan: "Nested Loop" },
] as const;

export const COST = { custom: 29_814, generic: 349 } as const;
/** 1번 가게로 여덟 번 부른 시간(ms) */
export const RUNS = [229, 240, 251, 240, 218, 733, 781, 755];
/** 처음 다섯 번은 늘 새로 짠다. 그 뒤로는 범용 계획이 싸 보이면 그것을 쓴다 */
export const reused = (run: number) => run > 5 && COST.generic < COST.custom;

/** 짜는 시간과 돌리는 시간(ms) */
export const LOOKUP = {
  custom: { plan: 0.051, run: 0.015 },
  generic: { plan: 0.004, run: 0.01 },
} as const;
export const TOTAL = {
  custom: { plan: 0.1, run: 240 },
  generic: { plan: 0, run: 733 },
} as const;

export interface FitState {
  kind: "fit";
  shown: number;
}
export interface RunState {
  kind: "runs";
  /** 돌려 본 횟수, 비용을 견주어 보였나 */
  count: number;
  compared: boolean;
}
export interface WorthState {
  kind: "worth";
  at: "new" | "reuse" | "total" | "forced";
}
export type ValueState = FitState | RunState | WorthState;

export function describe(s: ValueState): string {
  if (s.kind === "fit")
    return s.shown
      ? SHOPS.slice(0, s.shown)
          .map((x) => `${x.id} ${x.guess} ${x.plan}`)
          .join(", ")
      : "one shop holds 30%";
  if (s.kind === "runs")
    return (
      RUNS.slice(0, s.count)
        .map((ms, i) => `${ms}${reused(i + 1) ? " reused" : ""}`)
        .concat(s.compared ? `cost ${COST.custom} against ${COST.generic}` : [])
        .join(", ") || "prepared"
    );
  return {
    new: `lookup: planning ${LOOKUP.custom.plan}, running ${LOOKUP.custom.run}`,
    reuse: `lookup: planning ${LOOKUP.generic.plan}, running ${LOOKUP.generic.run}`,
    total: `total: ${TOTAL.custom.run} planned anew, ${TOTAL.generic.run} reused`,
    forced: "total: always planned anew",
  }[s.at];
}

export function scenarios(locale: Locale): Scenario<ValueState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);

  const fit = (shown: number, caption: string): Frame<ValueState> => ({
    state: { kind: "fit", shown },
    caption,
  });
  const fits = [
    fit(
      0,
      say(
        "판매 100만 줄의 30% 가 1번 가게의 것입니다. 나머지는 7만 곳 가까이가 나눠 가졌습니다.",
        "Shop 1 holds 30% of 1,000,000 sales. Nearly 70,000 other shops share the rest.",
      ),
    ),
    fit(
      1,
      say(
        "1번 가게를 물으면 30만 줄로 어림합니다. 해시 조인을 고릅니다.",
        "Ask for shop 1, and the guess is 300,000 rows. It picks a hash join.",
      ),
    ),
    fit(
      2,
      say(
        "777번 가게를 물으면 19줄로 어림합니다. 중첩 루프를 고릅니다.",
        "Ask for shop 777, and the guess is 19 rows. It picks a nested loop.",
      ),
    ),
    fit(
      3,
      say(
        "가게를 비워 두고 짜면 어느 값인지 몰라 평균인 28줄로 어림합니다. 중첩 루프입니다.",
        "Planned with the shop left blank, it can only guess the average, 28 rows. A nested loop.",
      ),
    ),
  ];

  const runs = (count: number, caption: string, compared = false): Frame<ValueState> => ({
    state: { kind: "runs", count, compared },
    caption,
  });
  const times = [
    runs(
      0,
      say(
        "가게 자리를 비운 문장을 한 번 준비해 두고, 1번 가게로 여덟 번 부릅니다.",
        "We prepare the statement once with the shop left blank, and run it eight times for shop 1.",
      ),
    ),
    runs(
      5,
      say(
        "처음 다섯 번은 부를 때마다 값을 보고 새로 짭니다. 240ms 안팎입니다.",
        "The first five times it plans anew after seeing the value. Each takes about 240 ms.",
      ),
    ),
    runs(
      5,
      say(
        "여섯 번째에 비용을 견줍니다. 새로 짠 계획은 29,814, 비워 두고 짠 계획은 349 입니다.",
        "The sixth time it compares costs: 29,814 for the new plans, 349 for the blank one.",
      ),
      true,
    ),
    runs(
      6,
      say(
        "싸 보이는 쪽을 돌려 씁니다. 28줄로 보고 셈한 값이라 실제로는 733ms 가 걸립니다.",
        "It reuses the one that looks cheap. That cost assumed 28 rows, so it really takes 733 ms.",
      ),
      true,
    ),
    runs(
      8,
      say(
        "견주는 값이 그대로라 그다음에도 같은 계획입니다. 세 배 느린 채로 남습니다.",
        "The costs stay the same, so the plan does too. It remains three times slower.",
      ),
      true,
    ),
  ];

  const worth = (at: WorthState["at"], caption: string): Frame<ValueState> => ({
    state: { kind: "worth", at },
    caption,
  });
  const worths = [
    worth(
      "new",
      say(
        "번호로 한 줄을 찾는 문장입니다. 돌리는 데 0.015ms, 짜는 데 0.051ms 가 듭니다.",
        "This statement finds one row by its number. It takes 0.015 ms to run and 0.051 ms to plan.",
      ),
    ),
    worth(
      "reuse",
      say(
        "계획을 돌려 쓰면 짜는 시간이 0.004ms 로 줄어듭니다. 자주 부를수록 이롭습니다.",
        "Reusing the plan cuts planning to 0.004 ms. The more often it runs, the better.",
      ),
    ),
    worth(
      "total",
      say(
        "1번 가게의 합계는 거꾸로입니다. 짜는 0.1ms 를 아끼려다 돌리는 시간이 세 배가 됩니다.",
        "The total for shop 1 is the opposite. Saving 0.1 ms of planning triples the running time.",
      ),
    ),
    worth(
      "forced",
      say(
        "이런 문장은 늘 새로 짜라고 설정합니다. 다시 240ms 안팎으로 돌아옵니다.",
        "Tell the database to always plan such a statement anew. It is back to about 240 ms.",
      ),
    ),
  ];

  return [
    { label: say("값마다 맞는 계획", "A plan for each value"), frames: fits },
    { label: say("여섯 번째에 바뀐다", "The sixth time"), frames: times },
    { label: say("이로울 때, 해로울 때", "When reuse helps"), frames: worths },
  ];
}
