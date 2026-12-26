// 다시 띄우기와 시작 횟수 제한 (OS-010). 창과 횟수는 systemd 262 의 ratelimit_below(), 쉬는 시간은
// service_restart_usec_next() 의 계산을 그대로 옮겨 돌린다. 시각은 초 단위로 다듬은 예시다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** StartLimitIntervalSec= 과 StartLimitBurst= 의 기본값 */
export const INTERVAL = 10;
export const BURST = 5;

export interface RateLimit {
  /** 창이 열린 시각. 아직 없으면 null */
  begin: number | null;
  num: number;
}

/** 시작해도 되는지 묻고 한 번 센다. 거절된 시도도 세지만 창은 늘어나지 않는다 */
export function below(rl: RateLimit, now: number): { rl: RateLimit; ok: boolean } {
  if (rl.begin === null || now - rl.begin > INTERVAL)
    return { rl: { begin: now, num: 1 }, ok: true };
  const num = rl.num + 1;
  return { rl: { ...rl, num }, ok: num <= BURST };
}

/** n 번째 다시 시작 전에 쉬는 초. steps 걸음에 걸쳐 first 에서 max 로 같은 비율로 는다 */
export function restartDelay(n: number, first: number, steps: number, max: number): number {
  if (n <= 1) return first;
  if (n > steps) return max;
  return first * (max / first) ** ((n - 1) / steps);
}

export interface Try {
  at: number;
  ok: boolean;
}

export interface LimitState {
  kind: "limit";
  /** 이번에 손으로 친 명령 */
  command: "start" | "reset-failed" | null;
  tries: Try[];
  rl: RateLimit;
  service: "stopped" | "restarting" | "failed" | "running";
}

export interface BackoffState {
  kind: "backoff";
  /** 지금까지 쉰 시간(초) */
  delays: number[];
  /** 이번에 눈여겨볼 막대들 */
  look: number[];
}

export type RestartState = LimitState | BackoffState;

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: RestartState): string {
  if (s.kind === "backoff")
    return `waits: ${s.delays.map((d) => `${d}s`).join(", ") || "none yet"}`;
  const tries = s.tries.map((t) => `${t.at}s ${t.ok ? "started" : "refused"}`).join(", ");
  return `${s.command ?? "systemd"} | tries: ${tries || "none"} | counted ${s.rl.num} of ${BURST} | ${s.service}`;
}

export const BACKOFF = { first: 10, steps: 4, max: 160 } as const;

export function scenarios(locale: Locale): Scenario<RestartState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const frames: Frame<RestartState>[] = [];
  let s: LimitState = {
    kind: "limit",
    command: null,
    tries: [],
    rl: { begin: null, num: 0 },
    service: "stopped",
  };
  const push = (more: Partial<LimitState>, ko: string, en: string) => {
    s = { ...s, command: null, ...more };
    frames.push({ state: s, caption: say(ko, en) });
  };
  /** 시각들에 차례로 시작해 본다 */
  const tryAt = (...times: number[]) => {
    let { rl } = s;
    const tries = [...s.tries];
    for (const at of times) {
      const answer = below(rl, at);
      rl = answer.rl;
      tries.push({ at, ok: answer.ok });
    }
    return { rl, tries };
  };

  push(
    {},
    "켜지자마자 죽는 app 입니다. 죽으면 1초 쉬고 다시 띄우라고 적었습니다.",
    "This app dies right after it starts. It says: wait 1 second, then restart.",
  );
  push(
    { ...tryAt(0), service: "restarting" },
    "첫 시작입니다. 이때 10초짜리 창이 열리고 한 번으로 셉니다.",
    "The first start. A 10-second window opens now, and the count is one.",
  );
  push(
    { ...tryAt(1) },
    "죽어서 1초 뒤 다시 띄웁니다. 두 번입니다.",
    "It died, and is started again a second later. That makes two.",
  );
  push(
    { ...tryAt(2, 3, 4) },
    "똑같은 일이 되풀이됩니다. 창이 끝나기 전에 다섯 번이 찼습니다.",
    "The same thing repeats. Five starts are used up before the window ends.",
  );
  push(
    { ...tryAt(5), service: "failed" },
    "여섯 번째는 거절됩니다. app 은 failed 로 남고 더는 저절로 뜨지 않습니다.",
    "The sixth is refused. app stays failed and is not restarted any more.",
  );
  push(
    { ...tryAt(7), command: "start" },
    "원인을 고쳐 손으로 시작해도 거절됩니다. 손으로 한 시작도 함께 셉니다.",
    "You fix the cause and start it by hand: refused. Manual starts are counted too.",
  );
  push(
    { command: "reset-failed", rl: { begin: null, num: 0 }, service: "stopped" },
    "reset-failed 를 하면 센 수와 창이 지워집니다.",
    "reset-failed clears the count and the window.",
  );
  push(
    { ...tryAt(9), command: "start", service: "running" },
    "이제 시작됩니다. 10초 창이 지나기를 기다렸다가 시작해도 됩니다.",
    "Now it starts. Waiting until the 10-second window has passed works as well.",
  );

  const delays = [1, 2, 3, 4, 5, 6].map((n) =>
    Math.round(restartDelay(n, BACKOFF.first, BACKOFF.steps, BACKOFF.max)),
  );
  const backoff = (n: number, look: number[], ko: string, en: string): Frame<RestartState> => ({
    state: { kind: "backoff", delays: delays.slice(0, n), look },
    caption: say(ko, en),
  });
  return [
    { label: say("횟수 제한", "Start limit"), frames },
    {
      label: say("점점 길게 쉬기", "Longer and longer waits"),
      frames: [
        backoff(
          0,
          [],
          "상대 서버가 꺼져 있어 app 이 자꾸 실패합니다. 이번에는 쉬는 시간을 늘려 봅니다.",
          "app keeps failing because another server is down. This time the waits grow.",
        ),
        backoff(
          1,
          [0],
          "처음에는 RestartSec= 에 적은 10초를 쉬고 다시 띄웁니다.",
          "The first restart comes after the 10 seconds written in RestartSec=.",
        ),
        backoff(
          3,
          [1, 2],
          "또 실패하면 20초, 그다음은 40초를 쉽니다. 걸음마다 두 배입니다.",
          "The next failures wait 20 seconds, then 40. It doubles at every step.",
        ),
        backoff(
          5,
          [3, 4],
          "80초를 지나 160초에 닿습니다. RestartMaxDelaySec= 에 적은 천장입니다.",
          "Past 80 seconds it reaches 160, the ceiling written in RestartMaxDelaySec=.",
        ),
        backoff(
          6,
          [5],
          "그다음부터는 늘 160초입니다. 꺼진 상대를 쉬지 않고 두드리지 않습니다.",
          "From then on it is always 160. The dead server is not hammered.",
        ),
        backoff(
          6,
          [0, 1, 2, 3, 4, 5],
          "10초 안에 다섯 번이 찰 일이 없으니, 횟수 제한에 걸리지 않고 계속 시도합니다.",
          "Five starts never fit in 10 seconds, so the limit is not hit and it keeps trying.",
        ),
      ],
    },
  ];
}
