// 우선순위와 기아, 에이징 (OS-018). 선점형 우선순위 스케줄링, 수가 작을수록 높다. 두 시나리오:
//   starve   우선순위 3 인 A 가 우선순위 1 인 B, C, D 에 계속 밀려 9 를 기다린다
//   aging    준비 큐에서 2 를 기다릴 때마다 수를 1 줄인다: A 가 시각 7 에 0 이 되어 D 보다 먼저 돈다
// 같은 우선순위끼리는 밀어내지 않는다. 엔진은 ../scheduling-metrics/model 의 simulate() 이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { describePicture, pictures, type Job, type Picture } from "../scheduling-metrics/model";

export const JOBS: readonly Job[] = [
  { name: "A", arrival: 0, bursts: [3], priority: 3 },
  { name: "B", arrival: 1, bursts: [3], priority: 1 },
  { name: "C", arrival: 3, bursts: [3], priority: 1 },
  { name: "D", arrival: 6, bursts: [3], priority: 1 },
];
export const AGING_EVERY = 2;

export interface PrioState extends Picture {
  /** 에이징 주기. 0 이면 끔 */
  aging: number;
}

export const describe = (s: PrioState) =>
  `aging ${s.aging || "off"} | prio ${s.prio.join(",")} | ${describePicture(s)}`;

export function scenarios(locale: Locale): Scenario<PrioState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const build = (aging: number, caption: (p: PrioState, k: number) => string) =>
    pictures("priority", JOBS, 12, { preempt: true, agingEvery: aging || undefined }).map(
      (p, k): Frame<PrioState> => {
        const state = { ...p, aging };
        return { state, caption: caption(state, k) };
      },
    );

  const starve = build(0, (p, k) => {
    switch (k) {
      case 0:
        return say(
          "시각 0. 우선순위 3 인 A 혼자라 A 가 돕니다. 수가 작을수록 높습니다.",
          "Time 0. A, at priority 3, is alone and runs. A smaller number means higher priority.",
        );
      case 1:
        return say(
          "시각 1. 우선순위 1 인 B 가 와서 A 를 밀어냅니다.",
          "Time 1. B arrives at priority 1 and preempts A.",
        );
      case 2:
        return say(
          "시각 3. 우선순위 1 인 C 가 옵니다. B 와 같아서 B 가 계속 돕니다.",
          "Time 3. C arrives at priority 1. It ties with B, so B keeps running.",
        );
      case 3:
        return say(
          "시각 4. B 가 끝났습니다. 1 인 C 가 3 인 A 보다 먼저입니다.",
          "Time 4. B finishes. C, at 1, goes before A, at 3.",
        );
      case 4:
        return say(
          "시각 6. 우선순위 1 인 D 가 또 옵니다. A 는 다시 뒤로 밀립니다.",
          "Time 6. D arrives at priority 1, and A is pushed back again.",
        );
      case 5:
        return say("시각 7. C 가 끝나고 D 가 돕니다.", "Time 7. C finishes and D runs.");
      case 6:
        return say(
          "시각 10. 높은 작업이 다 끝나서야 A 가 다시 돕니다.",
          "Time 10. Only after every higher job is done does A run again.",
        );
      case 7:
        return say(
          `시각 12. 모두 끝났습니다. A 는 ${p.waited[0]} 를 기다렸습니다.`,
          `Time 12. All done. A waited ${p.waited[0]}.`,
        );
      default:
        return say(
          "높은 작업이 끝없이 오면 A 는 영영 돌지 못합니다. 이것이 기아입니다.",
          "If higher jobs kept coming, A would never run. That is starvation.",
        );
    }
  });

  const aging = build(AGING_EVERY, (p, k) => {
    switch (k) {
      case 0:
        return say(
          "시각 0. 같은 넷에 에이징을 켭니다. 2 를 기다릴 때마다 수가 1 줄어듭니다.",
          "Time 0. Same four jobs, now with aging: every 2 spent waiting takes 1 off the number.",
        );
      case 1:
        return say(
          "시각 1. 우선순위 1 인 B 가 와서 A 를 밀어냅니다.",
          "Time 1. B arrives at priority 1 and preempts A.",
        );
      case 2:
        return say(
          "시각 3. 2 를 기다린 A 가 3 에서 2 로 올랐습니다. C 도 옵니다.",
          "Time 3. Having waited 2, A rises from 3 to 2. C arrives as well.",
        );
      case 3:
        return say(
          "시각 4. B 가 끝났습니다. 1 인 C 가 2 인 A 보다 먼저입니다.",
          "Time 4. B finishes. C, at 1, still goes before A, at 2.",
        );
      case 4:
        return say(
          "시각 5. A 가 1 이 되어 C 와 같아졌습니다. 같으면 밀어내지 않습니다.",
          "Time 5. A reaches 1, equal to C. A tie does not preempt.",
        );
      case 5:
        return say("시각 6. 우선순위 1 인 D 가 옵니다.", "Time 6. D arrives at priority 1.");
      case 6:
        return say(
          "시각 7. C 가 끝났습니다. 0 까지 오른 A 가 D 보다 먼저 돕니다.",
          "Time 7. C finishes. A, now up to 0, runs before D.",
        );
      case 7:
        return say(
          "시각 8. 기다리는 D 도 에이징으로 1 에서 0 이 됩니다.",
          "Time 8. D, waiting too, ages from 1 to 0.",
        );
      case 8:
        return say(
          `시각 9. A 가 끝났습니다. ${p.waited[0]} 을 기다렸습니다. D 가 돕니다.`,
          `Time 9. A finishes after waiting ${p.waited[0]}. D runs.`,
        );
      case 9:
        return say("시각 12. 모두 끝났습니다.", "Time 12. All done.");
      default:
        return say(
          `에이징 덕분에 A 의 대기가 9 에서 ${p.waited[0]} 으로 줄었습니다.`,
          `Thanks to aging, A's wait fell from 9 to ${p.waited[0]}.`,
        );
    }
  });

  return [
    { label: say("에이징 없음", "No aging"), frames: starve },
    { label: say("에이징 켬", "With aging"), frames: aging },
  ];
}
