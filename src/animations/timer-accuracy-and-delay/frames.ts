// 늦게 울리는 timer (OS-012). 첫 시나리오는 AccuracySec= 의 여유 안에서 한 번에 깨우기, 둘째는 RandomizedDelaySec= 로 흩기다.
// 깨어날 때는 systemd 262 의 sd-event.c (sleep_between 과 그것을 부르는 차례)를 초 단위로 옮겨 고른다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

/** 부팅 ID 에서 뽑는, 이 서버가 분마다 깨어나는 자리 (초) */
export const SPOT = 40;

/** a 와 b 사이에서 깨어날 때. 분마다, 10초마다, 1초마다 같은 자리를 차례로 찾는다 */
export function sleepBetween(a: number, b: number, spot = SPOT): number {
  for (const step of [60, 10, 1]) {
    let c = Math.floor(b / step) * step + (spot % step);
    if (c >= b) c -= step;
    if (c >= a) return c;
  }
  return b;
}

export interface Timer {
  /** 정한 때: 02:00:00 부터 센 초 */
  due: number;
  /** AccuracySec= (초) */
  accuracy: number;
}

export interface WakeUp {
  at: number;
  /** 이때 함께 울리는 timer 들 */
  fired: number[];
}

/** 가장 먼저 울릴 때부터 가장 먼저 끝나는 여유 사이에 깨어나, 때가 된 것을 모두 울린다 */
export function wakeUps(timers: readonly Timer[]): WakeUp[] {
  const all: WakeUp[] = [];
  let left = timers.map((_, i) => i);
  while (left.length > 0) {
    const a = Math.min(...left.map((i) => timers[i].due));
    const b = Math.min(...left.map((i) => timers[i].due + timers[i].accuracy));
    const at = sleepBetween(a, b);
    const fired = left.filter((i) => timers[i].due <= at);
    all.push({ at, fired });
    left = left.filter((i) => !fired.includes(i));
  }
  return all;
}

/** 세 timer 의 때 */
export const DUE = [0, 10, 25] as const;

export interface WakeState {
  kind: "wake";
  /** timer 마다의 AccuracySec= */
  accuracy: readonly number[];
  /** 여유만 그림, 깨어나는 자리까지 그림, 울림 */
  show: "windows" | "spot" | "fired";
}

/** 서버의 수, 늦추는 시간의 끝(분), 백업 한 번에 걸리는 시간(분) */
export const SERVERS = 4;
export const DELAY = 10;
export const LENGTH = 3;

export interface SpreadState {
  kind: "spread";
  setting: "none" | "random" | "fixed";
  day: 1 | 2;
}

/** 0 부터 1 사이에 고르게 퍼진 값을 흉내 낸다. 같은 씨앗이면 늘 같은 값이다 */
export function draw(server: number, seed: number): number {
  let x = (server + 1) * 7919 + seed * 104729;
  x = Math.imul(x ^ (x >>> 7), 48271) >>> 0;
  return (x % 1000) / 1000;
}

/** 알아보기 쉬운 그림이 나오는 씨앗을 골랐다. 뽑기에 따라서는 셋, 넷이 겹치는 날도 있다 */
const SEED = { random: { 1: 2, 2: 1 }, fixed: 15 };

/** 서버마다 백업을 시작하는 때 (0시부터 센 분) */
export const starts = ({ setting, day }: SpreadState): number[] =>
  Array.from({ length: SERVERS }, (_, i) =>
    setting === "none" ? 0 : draw(i, setting === "fixed" ? SEED.fixed : SEED.random[day]) * DELAY,
  );

/** 한때 함께 보내는 서버가 가장 많은 수 */
export const most = (from: readonly number[]) =>
  Math.max(...from.map((t) => from.filter((u) => u <= t && t < u + LENGTH).length));

export type AccuracyState = WakeState | SpreadState;

/** 장면을 말로 옮긴 글 (읽기 프로그램, e2e) */
export function describe(s: AccuracyState): string {
  if (s.kind === "wake") {
    const wakes = wakeUps(DUE.map((due, i) => ({ due, accuracy: s.accuracy[i] })));
    const done = wakes.map(
      ({ at, fired }) => `second ${at}: ${fired.map((i) => i + 1).join(", ")}`,
    );
    return `accuracy ${s.accuracy.map((a) => `${a}s`).join(", ")} | ${s.show === "fired" ? `${wakes.length} wake-ups: ${done.join("; ")}` : s.show === "spot" ? `wakes at second ${SPOT} of a minute` : "windows"}`;
  }
  const from = starts(s);
  return `delay ${s.setting}, day ${s.day} | starts ${from.map((t) => `${t.toFixed(1)} min`).join(", ")} | at most ${most(from)} at once`;
}

export function scenarios(locale: Locale): Scenario<AccuracyState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const step = (state: AccuracyState, ko: string, en: string): Frame<AccuracyState> => ({
    state,
    caption: say(ko, en),
  });
  const wake = (accuracy: readonly number[], show: WakeState["show"]): WakeState => ({
    kind: "wake",
    accuracy,
    show,
  });
  const loose = [60, 60, 60];
  const spread = (setting: SpreadState["setting"], day: 1 | 2): SpreadState => ({
    kind: "spread",
    setting,
    day,
  });
  return [
    {
      label: say("모아서 깨우기", "Waking up once"),
      frames: [
        step(
          wake([0, 0, 0], "fired"),
          "세 timer 의 때가 2시 정각, 10초, 25초입니다. 딱 맞추면 CPU 가 세 번 깨어납니다.",
          "Three timers are due at two o'clock, 10 and 25 seconds after. To be exact, the CPU wakes 3 times.",
        ),
        step(
          wake(loose, "windows"),
          "하지만 기본값은 1분의 여유입니다. 점선 칸 안이라면 언제 울려도 됩니다.",
          "By default, though, a timer has a minute to spare. Any time inside its dashed box will do.",
        ),
        step(
          wake(loose, "spot"),
          "systemd 는 분마다 깨어날 자리를 하나 정해 둡니다. 이 서버에서는 40초입니다.",
          "systemd has picked one spot in every minute for waking up. On this server it is second 40.",
        ),
        step(
          wake(loose, "fired"),
          "셋이 40초에 함께 울립니다. 한 번만 깨어나는 대신, 첫째는 40초 늦습니다.",
          "All three fire at second 40. The CPU wakes only once, but the first timer is 40 seconds late.",
        ),
        step(
          wake([1, 60, 60], "fired"),
          "늦으면 안 되는 첫째에만 AccuracySec=1s 를 적었습니다. 정각에 울립니다.",
          "Only the first one must not be late, so it gets AccuracySec=1s. Now it fires on time.",
        ),
      ],
    },
    {
      label: say("일부러 흩기", "Spreading out"),
      frames: [
        step(
          spread("none", 1),
          "서버 넷이 0시에 같은 저장소로 백업을 보냅니다. 넷이 한꺼번에 몰립니다.",
          "At midnight, four servers send their backups to the same storage. All arrive at once.",
        ),
        step(
          spread("random", 1),
          "서버마다 0분에서 10분 사이에서 늦출 시간을 뽑습니다. 몰리던 것이 흩어집니다.",
          "Each server draws a delay between 0 and 10 minutes. The crowd is spread out.",
        ),
        step(
          spread("random", 2),
          "둘째 날에는 새로 뽑습니다. 같은 서버도 날마다 때가 다릅니다.",
          "On the second day they draw again. The same server starts at a different time.",
        ),
        step(
          spread("fixed", 1),
          "FixedRandomDelay=true 를 더하면 서버마다 한 번 정한 만큼만 늦습니다.",
          "With FixedRandomDelay=true, each server keeps one delay of its own.",
        ),
        step(
          spread("fixed", 2),
          "둘째 날에도 같은 때에 시작합니다. 흩어져 있으면서도 때를 미리 알 수 있습니다.",
          "On the second day they start at the same times: spread out, and still predictable.",
        ),
      ],
    },
  ];
}
