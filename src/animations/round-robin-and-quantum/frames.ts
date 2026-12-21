// 라운드 로빈과 퀀텀 (OS-018). 묶음의 예제 넷을 퀀텀만 바꿔 세 번 돌린다:
//   q2   퀀텀 2: 평균 대기 4.5, 평균 응답 1.75, 선점 셋
//   q1   퀀텀 1: 평균 응답 0.75 로 가장 빠르지만 선점이 여섯
//   q6   퀀텀 6 (가장 긴 버스트): 선점이 없고 간트 차트가 FCFS 와 같다
// 같은 시각에 새로 온 작업은 퀀텀을 다 쓴 작업보다 앞에 선다. 기다리는 작업이 없으면 퀀텀을 새로 받아 계속 돈다(선점 아님).
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";
import { FOUR, describePicture, fmt, pictures, type Picture } from "../scheduling-metrics/model";

export interface RrState extends Picture {
  quantum: number;
}

export const describe = (s: RrState) => `quantum ${s.quantum} | ${describePicture(s)}`;

/** 횟수를 읽는 말 */
const COUNT_KO = ["영", "한", "두", "세", "네", "다섯", "여섯"];
const COUNT_EN = ["no", "one", "two", "three", "four", "five", "six"];

export function scenarios(locale: Locale): Scenario<RrState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const build = (quantum: number, caption: (p: RrState, k: number) => string) =>
    pictures("rr", FOUR, 12, { quantum }).map((p, k): Frame<RrState> => {
      const state = { ...p, quantum };
      return { state, caption: caption(state, k) };
    });

  const q2 = build(2, (p, k) => {
    switch (k) {
      case 0:
        return say(
          "시각 0. A 가 퀀텀 2 를 받아 돌기 시작합니다.",
          "Time 0. A gets a quantum of 2 and starts running.",
        );
      case 1:
        return say(
          "시각 1. B 가 와서 줄에 섭니다. A 는 퀀텀이 남아 계속 돕니다.",
          "Time 1. B arrives and waits. A still has quantum left and keeps running.",
        );
      case 2:
        return say(
          "시각 2. A 는 퀀텀을 다 써 줄 끝으로 가고, 방금 온 C 가 A 앞에 섭니다.",
          "Time 2. A has used its quantum and goes to the back; C, just arrived, lines up ahead of A.",
        );
      case 3:
        return say(
          "시각 3. D 가 와서 줄 끝에 섭니다. B 는 퀀텀이 1 남았습니다.",
          "Time 3. D arrives and joins the back. B has 1 of its quantum left.",
        );
      case 4:
        return say(
          "시각 4. B 가 퀀텀을 다 써 줄 끝으로 가고 C 가 돕니다.",
          "Time 4. B has used its quantum and goes to the back; C runs.",
        );
      case 5:
        return say(
          "시각 5. 1 짜리 C 는 퀀텀을 다 쓰기 전에 끝났습니다. A 차례입니다.",
          "Time 5. C needed only 1 and finished before its quantum ran out. A's turn.",
        );
      case 6:
        return say(
          "시각 7. A 가 또 퀀텀을 다 써 줄 끝으로 가고 D 가 돕니다.",
          "Time 7. A uses up its quantum again and goes to the back; D runs.",
        );
      case 7:
        return say(
          "시각 9. D 가 끝나고 B 가 남은 1 을 돕니다.",
          "Time 9. D finishes and B runs its last 1.",
        );
      case 8:
        return say(
          "시각 10. B 가 끝나고 A 가 남은 2 를 돕니다.",
          "Time 10. B finishes and A runs its last 2.",
        );
      case 9:
        return say(
          `시각 12. 모두 끝났습니다. 선점은 ${COUNT_KO[p.preemptions]} 번입니다.`,
          `Time 12. All done, with ${COUNT_EN[p.preemptions]} preemptions.`,
        );
      default:
        return say(
          `평균 대기 ${fmt(p.avg!.waiting)} 는 SJF 의 4 보다 길지만, 평균 응답은 ${fmt(p.avg!.response)} 입니다.`,
          `The average wait of ${fmt(p.avg!.waiting)} is longer than SJF's 4, but the average response is ${fmt(p.avg!.response)}.`,
        );
    }
  });

  const q1 = build(1, (p, k) => {
    switch (k) {
      case 0:
        return say(
          "시각 0. 이번 퀀텀은 1 입니다. A 가 1 만큼 돕니다.",
          "Time 0. This time the quantum is 1. A runs for 1.",
        );
      case 1:
        return say(
          "시각 1. B 가 오자 1 을 쓴 A 는 줄 끝으로 갑니다. 첫 선점입니다.",
          "Time 1. B arrives, and A, having used its 1, goes to the back: the first preemption.",
        );
      case 2:
        return say(
          "시각 2. C 가 오고, 1 을 쓴 B 는 C 뒤로 갑니다. A 가 다시 돕니다.",
          "Time 2. C arrives, and B, having used its 1, goes behind C. A runs again.",
        );
      case 3:
        return say(
          "시각 3. D 가 오고, C 가 처음으로 CPU 를 받습니다.",
          "Time 3. D arrives, and C gets the CPU for the first time.",
        );
      case 4:
        return say(
          "시각 4. 1 짜리 C 가 끝났습니다. B 차례입니다.",
          "Time 4. C, needing just 1, finishes. B's turn.",
        );
      case 5:
        return say(
          "시각 5. D 가 처음 CPU 를 받습니다. 도착 2 뒤라 응답 2 입니다.",
          "Time 5. D gets the CPU for the first time, 2 after arriving: response 2.",
        );
      case 6:
        return say(
          "시각 6. 칸마다 CPU 를 쓰는 작업이 바뀝니다.",
          "Time 6. The job on the CPU changes at every step.",
        );
      case 7:
        return say("시각 7. B 가 마지막 1 을 돕니다.", "Time 7. B runs its last 1.");
      case 8:
        return say(
          "시각 8. B 가 끝나고 D 가 마지막 1 을 돕니다.",
          "Time 8. B finishes and D runs its last 1.",
        );
      case 9:
        return say(
          "시각 9. D 가 끝나 A 혼자 남았습니다. A 는 3 이 남았습니다.",
          "Time 9. D finishes, leaving A alone with 3 left.",
        );
      case 10:
        return say(
          "시각 10. 기다리는 작업이 없어 A 는 퀀텀을 새로 받아 계속 돕니다.",
          "Time 10. No one is waiting, so A gets a fresh quantum and keeps running.",
        );
      case 11:
        return say(
          "시각 11. 밀어낸 것이 아니라서 선점 수는 그대로입니다.",
          "Time 11. Nothing was pushed off the CPU, so the preemption count stays the same.",
        );
      case 12:
        return say(
          `시각 12. 모두 끝났습니다. 선점은 ${COUNT_KO[p.preemptions]} 번입니다.`,
          `Time 12. All done, with ${COUNT_EN[p.preemptions]} preemptions.`,
        );
      default:
        return say(
          `평균 응답 ${fmt(p.avg!.response)} 로 가장 빠르지만, 선점도 가장 많습니다.`,
          `An average response of ${fmt(p.avg!.response)} is the fastest, but there are also the most preemptions.`,
        );
    }
  });

  const q6 = build(6, (p, k) => {
    switch (k) {
      case 0:
        return say(
          "시각 0. 퀀텀을 가장 긴 버스트와 같은 6 으로 늘렸습니다.",
          "Time 0. The quantum is now 6, as long as the longest burst.",
        );
      case 1:
        return say(
          "시각 1. B 가 와도 A 는 퀀텀이 남아 계속 돕니다.",
          "Time 1. B arrives, but A still has quantum left and keeps running.",
        );
      case 2:
        return say("시각 2. C 가 와서 B 뒤에 섭니다.", "Time 2. C arrives and lines up behind B.");
      case 3:
        return say(
          "시각 3. D 까지 와서 셋이 기다립니다.",
          "Time 3. D arrives too; three are waiting.",
        );
      case 4:
        return say(
          "시각 6. A 가 퀀텀 안에 끝나 아무도 밀려나지 않습니다. B 차례입니다.",
          "Time 6. A finishes within its quantum, so no one is preempted. B's turn.",
        );
      case 5:
        return say(
          "시각 9. B 도 퀀텀 안에 끝나고 C 가 돕니다.",
          "Time 9. B also finishes within its quantum, and C runs.",
        );
      case 6:
        return say("시각 10. C 가 끝나고 D 가 돕니다.", "Time 10. C finishes and D runs.");
      case 7:
        return say(
          "시각 12. 모두 끝났습니다. 간트 차트가 FCFS 와 똑같습니다.",
          "Time 12. All done. The Gantt chart is exactly the same as FCFS.",
        );
      default:
        return say(
          `평균 대기 ${fmt(p.avg!.waiting)}. 퀀텀이 가장 긴 버스트 이상이면 FCFS 가 됩니다.`,
          `Average wait ${fmt(p.avg!.waiting)}. With a quantum at least as long as the longest burst, RR becomes FCFS.`,
        );
    }
  });

  return [
    { label: say("퀀텀 2", "Quantum 2"), frames: q2 },
    { label: say("퀀텀 1", "Quantum 1"), frames: q1 },
    { label: say("퀀텀 6", "Quantum 6"), frames: q6 },
  ];
}
