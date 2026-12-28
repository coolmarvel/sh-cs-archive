// 실패한 트랜잭션 다시 하기 (DB-004): 고치기만 다시 보내면, 처음부터 다시 하면, 또 실패하면.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { WATCHED } from "../serializable/frames";
import { describeCall, run, type CallState, type Move } from "../write-skew/oncall";

/** 몇 번까지 해 볼지 정해 둔 상한 */
export const LIMIT = 4;

export type Outcome = "failed" | "ok";

export interface TriesState {
  /** 지금까지 해 본 시도의 끝 */
  tries: readonly Outcome[];
  /** 시도 뒤에 쉰 길이 */
  rests: readonly number[];
  did: "start" | "try" | "rest";
}

export type RetryState = { kind: "call"; call: CallState } | { kind: "tries"; tries: TriesState };

/** 실패할 때마다 두 배로 쉬었다가 다시 한다. 상한을 채우면 그만둔다 */
export function retry(attempt: (n: number) => Outcome, limit = LIMIT): TriesState[] {
  const tries: Outcome[] = [];
  const rests: number[] = [];
  const snap = (did: TriesState["did"]): TriesState => ({
    tries: [...tries],
    rests: [...rests],
    did,
  });
  const states = [snap("start")];
  for (let n = 1; n <= limit; n++) {
    tries.push(attempt(n));
    states.push(snap("try"));
    if (tries.at(-1) === "ok" || n === limit) break;
    rests.push(2 ** (n - 1));
    states.push(snap("rest"));
  }
  return states;
}

/** T1 이 확정하고 T2 가 확정하기 직전부터 본다 */
const FROM = WATCHED.length - 1;
export const RESEND: readonly Move[] = [
  ...WATCHED,
  { who: "T2", do: "resend" },
  { who: "T2", do: "commit" },
];
export const AGAIN: readonly Move[] = [
  ...WATCHED,
  { who: "T2", do: "again" },
  { who: "T2", do: "stay" },
];

export function scenarios(locale: Locale): Scenario<RetryState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: readonly RetryState[],
    captions: string[],
  ): Scenario<RetryState> => ({
    label,
    frames: states.map((state, i): Frame<RetryState> => ({ state, caption: captions[i] })),
  });
  const call = (moves: readonly Move[]) =>
    run("watch", moves)
      .slice(FROM)
      .map((c): RetryState => ({ kind: "call", call: c }));
  const before = ko
    ? "T1 은 kim 을 빼고 확정했습니다. T2 는 그 전에 2명을 세고 lee 를 고쳐 둔 채입니다."
    : "T1 has taken kim off and committed. T2 counted 2 before that, and has already changed lee.";
  const failed = ko
    ? "T2 의 확정이 40001 로 끝납니다. T2 가 고친 것은 모두 없던 일이 됩니다."
    : "T2's commit ends in 40001. Everything T2 has changed is undone.";
  return [
    make(ko ? "고치기만 다시 보내면" : "Send only the change again", call(RESEND), [
      before,
      failed,
      ko
        ? "T2 가 새 트랜잭션에서 고치는 문장만 다시 보냅니다. 2명이라는 옛 답은 그대로 믿습니다."
        : "T2 sends only the change again, in a new transaction. It still trusts its old count of 2.",
      ko
        ? "이제 겹치는 쪽이 없으니 오류 없이 확정됩니다. 당직이 아무도 없습니다."
        : "Nothing overlaps any more, so it commits without an error. Nobody is on call.",
    ]),
    make(ko ? "처음부터 다시 하면" : "Start over", call(AGAIN), [
      before,
      failed,
      ko
        ? "T2 가 새 트랜잭션에서 세는 것부터 다시 합니다. 이번에는 1명입니다."
        : "T2 starts over in a new transaction, counting first. This time it gets 1.",
      ko
        ? "1명이면 빠질 수 없습니다. 이번에는 고치는 문장을 아예 보내지 않고 끝냅니다."
        : "With 1 left, lee cannot leave. This time no change is sent at all, and T2 ends.",
    ]),
    make(
      ko ? "또 실패하면" : "What if it fails again?",
      retry((n) => (n < 3 ? "failed" : "ok")).map((t): RetryState => ({ kind: "tries", tries: t })),
      [
        ko
          ? "다시 해도 또 겹칠 수 있습니다. 끝없이 하지 않게 네 번까지만 하기로 정해 둡니다."
          : "A new attempt can overlap again. To avoid trying forever, we set a limit of four.",
        ko
          ? "첫 번째가 40001 로 끝납니다. 다시 해도 되는 오류입니다."
          : "The first attempt ends in 40001. That is an error worth trying again after.",
        ko
          ? "곧바로 하지 않고 잠깐 쉽니다. 붐빌 때 또 부딪치는 일을 줄입니다."
          : "We do not try again at once. A short rest makes another clash less likely while it is busy.",
        ko ? "두 번째도 40001 로 끝납니다." : "The second attempt ends in 40001 as well.",
        ko
          ? "이번에는 두 배로 쉽니다. 붐비는 때일수록 덜 자주 두드리려는 것입니다."
          : "This time we rest twice as long, so that we ask less often while it is busy.",
        ko
          ? "세 번째는 확정됩니다. 네 번째까지 실패했다면 그만두고 실패했다고 알렸을 것입니다."
          : "The third attempt commits. Had the fourth failed too, we would stop and report the failure.",
      ],
    ),
  ];
}

export function describe(s: RetryState): string {
  if (s.kind === "call") return describeCall(s.call);
  const { tries, rests, did } = s.tries;
  const list = tries.map(
    (t, i) =>
      `${i + 1}번째 ${t === "ok" ? "확정" : "오류 40001"}${rests[i] ? `, 쉬기 ${rests[i]}` : ""}`,
  );
  return `${did}: ${list.join(" / ") || "아직"}, 상한 ${LIMIT}번`;
}
