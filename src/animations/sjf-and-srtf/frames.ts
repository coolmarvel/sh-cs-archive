// SJF 와 SRTF (OS-018). 세 시나리오:
//   sjf      묶음의 예제를 비선점 SJF 로: CPU 가 빌 때만 가장 짧은 버스트를 고른다. 평균 대기 4
//   srtf     같은 예제를 SRTF 로: 새 작업이 올 때마다 남은 양이 가장 짧은 작업을 다시 고른다. 평균 대기 2.25, 선점 둘
//   starve   SRTF 에 짧은 일이 이어서 오면 긴 A 는 계속 밀린다: 평균 대기 1.5 인데 A 혼자 6
// 엔진은 ../scheduling-metrics/model 의 simulate() 이다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { josa } from "@/lib/josa";
import type { Frame } from "@/lib/player/player";
import {
  FOUR,
  describePicture,
  fmt,
  pictures,
  type Job,
  type Picture,
  type Policy,
} from "../scheduling-metrics/model";

export const STREAM: readonly Job[] = [
  { name: "A", arrival: 0, bursts: [5] },
  { name: "B", arrival: 1, bursts: [2] },
  { name: "C", arrival: 3, bursts: [2] },
  { name: "D", arrival: 5, bursts: [2] },
];

/** 횟수를 읽는 말 (선점 수가 작아서 여기까지면 된다) */
const COUNT_KO = ["영", "한", "두", "세", "네"];
const COUNT_EN = ["no", "one", "two", "three", "four"];

export type SjfState = Picture;
export const describe = describePicture;

export function scenarios(locale: Locale): Scenario<SjfState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const build = (
    policy: Policy,
    jobs: readonly Job[],
    horizon: number,
    caption: (p: Picture, k: number) => string,
  ) =>
    pictures(policy, jobs, horizon).map((p, k): Frame<SjfState> => ({
      state: p,
      caption: caption(p, k),
    }));
  const sum = (p: Picture) => `(${p.waited.join(" + ")}) / ${p.jobs.length}`;

  const sjf = build("sjf", FOUR, 12, (p, k) => {
    switch (k) {
      case 0:
        return say(
          "시각 0. 와 있는 것이 A 뿐이라 A 를 고릅니다. 버스트는 6 입니다.",
          "Time 0. Only A is here, so A is picked. Its burst is 6.",
        );
      case 1:
        return say(
          "시각 1. 버스트 3 인 B 가 왔지만, 비선점이라 A 가 계속 돕니다.",
          "Time 1. B, with a burst of 3, arrives, but A keeps running: SJF does not preempt.",
        );
      case 2:
        return say(
          "시각 2. 버스트 1 인 C 가 와서 줄에 섭니다.",
          "Time 2. C, with a burst of 1, arrives and waits.",
        );
      case 3:
        return say(
          "시각 3. D 까지 왔습니다. 큐의 버스트는 B 3, C 1, D 2 입니다.",
          "Time 3. D arrives too. The bursts in the queue are B 3, C 1, D 2.",
        );
      case 4:
        return say(
          "시각 6. A 가 끝났습니다. 큐에서 가장 짧은 C 를 고릅니다.",
          "Time 6. A finishes. The shortest in the queue, C, is picked.",
        );
      case 5:
        return say(
          "시각 7. C 가 끝나고 다음으로 짧은 D 가 돕니다.",
          "Time 7. C finishes and the next shortest, D, runs.",
        );
      case 6:
        return say(
          `시각 9. D 가 끝나고 남은 B 가 돕니다. B 는 ${josa(p.waited[1], "을", "를")} 기다렸습니다.`,
          `Time 9. D finishes and B, the last, runs. B waited ${p.waited[1]}.`,
        );
      case 7:
        return say("시각 12. 모두 끝났습니다.", "Time 12. All done.");
      default:
        return say(
          `평균 대기 ${sum(p)} = ${fmt(p.avg!.waiting)}. FCFS 의 4.75 보다 짧습니다.`,
          `Average wait ${sum(p)} = ${fmt(p.avg!.waiting)}, shorter than 4.75 under FCFS.`,
        );
    }
  });

  const srtf = build("srtf", FOUR, 12, (p, k) => {
    switch (k) {
      case 0:
        return say(
          "시각 0. A 혼자라 A 가 돕니다. 남은 양은 6 입니다.",
          "Time 0. A is alone, so A runs. It has 6 left.",
        );
      case 1:
        return say(
          "시각 1. 3 이 남은 B 가 와서, 5 가 남은 A 를 밀어냅니다.",
          "Time 1. B arrives with 3 left and preempts A, which has 5 left.",
        );
      case 2:
        return say(
          "시각 2. 1 이 남은 C 가 와서, 2 가 남은 B 를 밀어냅니다.",
          "Time 2. C arrives with 1 left and preempts B, which has 2 left.",
        );
      case 3:
        return say(
          "시각 3. C 가 끝났습니다. B 와 D 가 2 씩 남아 먼저 온 B 를 고릅니다.",
          "Time 3. C finishes. B and D both have 2 left; B came first, so B is picked.",
        );
      case 4:
        return say("시각 5. B 가 끝나고 D 가 돕니다.", "Time 5. B finishes and D runs.");
      case 5:
        return say(
          "시각 7. D 가 끝나고, 밀려났던 A 가 남은 5 를 돕니다.",
          "Time 7. D finishes, and A, preempted earlier, runs its remaining 5.",
        );
      case 6:
        return say(
          `시각 12. 모두 끝났습니다. 선점은 ${COUNT_KO[p.preemptions]} 번 일어났습니다.`,
          `Time 12. All done. There were ${COUNT_EN[p.preemptions]} preemptions.`,
        );
      default:
        return say(
          `평균 대기 ${sum(p)} = ${fmt(p.avg!.waiting)}. SJF 의 4 보다도 짧습니다.`,
          `Average wait ${sum(p)} = ${fmt(p.avg!.waiting)}, shorter even than SJF's 4.`,
        );
    }
  });

  const starve = build("srtf", STREAM, 11, (p, k) => {
    switch (k) {
      case 0:
        return say(
          "시각 0. 5 가 남은 A 가 돌기 시작합니다.",
          "Time 0. A, with 5 to do, starts running.",
        );
      case 1:
        return say(
          "시각 1. 2 짜리 B 가 와서, 4 가 남은 A 를 밀어냅니다.",
          "Time 1. B, needing 2, arrives and preempts A, which has 4 left.",
        );
      case 2:
        return say(
          "시각 3. B 가 끝나자 2 짜리 C 가 와서 A 보다 먼저 돕니다.",
          "Time 3. As B finishes, C arrives needing 2 and runs before A.",
        );
      case 3:
        return say(
          "시각 5. 또 D 가 와서 먼저 돕니다. A 는 아직 4 가 남았습니다.",
          "Time 5. D arrives and goes first again. A still has 4 left.",
        );
      case 4:
        return say(
          "시각 7. 짧은 일이 더 오지 않자 그제야 A 가 다시 돕니다.",
          "Time 7. Only when no more short jobs arrive does A run again.",
        );
      case 5:
        return say(
          `시각 11. A 는 ${josa(p.waited[0], "을", "를")} 기다렸습니다. 짧은 일이 끝없이 오면 영영 못 돕니다.`,
          `Time 11. A waited ${p.waited[0]}. If short jobs kept coming, it would never run.`,
        );
      default:
        return say(
          `평균 대기 ${fmt(p.avg!.waiting)} 는 좋아 보이지만, 이 숫자는 A 의 굶주림을 감춥니다.`,
          `An average wait of ${fmt(p.avg!.waiting)} looks good, but it hides A's starvation.`,
        );
    }
  });

  return [
    { label: "SJF", frames: sjf },
    { label: "SRTF", frames: srtf },
    { label: say("굶는 긴 일", "A starving long job"), frames: starve },
  ];
}
