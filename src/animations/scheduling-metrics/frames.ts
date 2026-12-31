// 스케줄러가 재는 세 가지 시간 (OS-018). 세 시나리오:
//   io     A(CPU 2, 입출력 3, CPU 2)와 B(CPU 6)를 FCFS 로: A 가 입출력을 기다리는 동안 B 가 CPU 를 쓴다
//   fcfs   길이 3 인 A, B, C 가 함께 와서 하나씩 끝까지: 평균 반환 6, 평균 응답 3
//   rr     같은 셋을 1 씩 번갈아: 평균 응답 1 로 줄고 평균 반환은 8 로 는다
// 엔진은 model.ts 의 simulate() 이고, 무언가 일어난 시각만 단계로 남긴 뒤 끝에 평균 단계를 하나 더한다.
import type { Scenario } from "@/components/stage/scenario";
import type { Locale } from "@/lib/i18n/config";
import { josa, ro } from "@/lib/josa";
import type { Frame } from "@/lib/player/player";
import { describePicture, fmt, pictures, type Job, type Picture } from "./model";

export const IO_PAIR: readonly Job[] = [
  { name: "A", arrival: 0, bursts: [2, 3, 2] },
  { name: "B", arrival: 0, bursts: [6] },
];
export const THREE: readonly Job[] = [
  { name: "A", arrival: 0, bursts: [3] },
  { name: "B", arrival: 0, bursts: [3] },
  { name: "C", arrival: 0, bursts: [3] },
];

export type MetricsState = Picture;
export const describe = describePicture;

export function scenarios(locale: Locale): Scenario<MetricsState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const build = (pics: Picture[], caption: (p: Picture, k: number) => string) =>
    pics.map((p, k): Frame<MetricsState> => ({ state: p, caption: caption(p, k) }));

  const io = build(pictures("fcfs", IO_PAIR, 10), (p, k) => {
    switch (k) {
      case 0:
        return say(
          "A 와 B 가 함께 왔습니다. A 가 먼저 CPU 를 받아 2 만큼 계산합니다.",
          "A and B arrive together. A gets the CPU first and computes for 2.",
        );
      case 1:
        return say(
          "A 가 입출력을 기다리러 갑니다. 비는 CPU 는 B 가 씁니다.",
          "A leaves to wait for I/O. B uses the free CPU.",
        );
      case 2:
        return say(
          "A 의 입출력이 끝나 준비 큐에 섭니다. FCFS 라 B 는 계속 돕니다.",
          "A's I/O is done and it joins the ready queue. Under FCFS, B keeps running.",
        );
      case 3:
        return say(
          "B 가 끝나고, 3 을 기다린 A 가 남은 계산 2 를 합니다.",
          "B finishes, and A, after waiting 3, does its last 2 of computing.",
        );
      case 4:
        return say(
          "시각 10 에 둘 다 끝났습니다. CPU 는 한 칸도 놀지 않았습니다.",
          "Both are done at time 10. The CPU was never idle.",
        );
      default:
        return say(
          `평균 반환 ${fmt(p.avg!.turnaround)}, 평균 대기 ${fmt(p.avg!.waiting)}, 평균 응답 ${fmt(p.avg!.response)} 입니다.`,
          `Average turnaround ${fmt(p.avg!.turnaround)}, waiting ${fmt(p.avg!.waiting)}, response ${fmt(p.avg!.response)}.`,
        );
    }
  });

  const fcfs = build(pictures("fcfs", THREE, 9), (p, k) => {
    const r = p.running;
    if (p.avg)
      return say(
        `평균 반환 ${fmt(p.avg.turnaround)}, 평균 응답 ${fmt(p.avg.response)} 입니다. 다음 시나리오와 견줘 보세요.`,
        `Average turnaround ${fmt(p.avg.turnaround)}, average response ${fmt(p.avg.response)}. Compare with the next scenario.`,
      );
    if (k === 0)
      return say(
        "길이가 3 으로 같은 A, B, C 가 함께 왔습니다. 하나씩 끝까지 돌립니다.",
        "A, B and C, each of length 3, arrive together. Each runs to the end in turn.",
      );
    if (r === null)
      return say(
        `모두 끝났습니다. 반환 시간은 3, 6, 9 입니다.`,
        `All done. The turnaround times are 3, 6 and 9.`,
      );
    const name = p.jobs[r].name;
    return say(
      `${p.jobs[p.finished[0]].name} 가 끝나고, ${name} 가 ${josa(p.waited[r], "을", "를")} 기다린 끝에 첫 응답을 받습니다.`,
      `${p.jobs[p.finished[0]].name} finishes, and ${name} gets its first response after waiting ${p.waited[r]}.`,
    );
  });

  const rr = build(pictures("rr", THREE, 9, { quantum: 1 }), (p, k) => {
    if (p.avg)
      return say(
        `평균 응답은 ${ro(p.avg.response)} 줄었지만 평균 반환은 ${ro(p.avg.turnaround)} 늘었습니다.`,
        `Average response fell to ${fmt(p.avg.response)}, but average turnaround rose to ${fmt(p.avg.turnaround)}.`,
      );
    const r = p.running;
    const name = r === null ? "" : p.jobs[r].name;
    switch (k) {
      case 0:
        return say(
          "이번에는 같은 셋을 1 씩 번갈아 돌립니다. A 가 먼저 1 만큼 돕니다.",
          "This time the same three take turns, 1 unit each. A runs first for 1.",
        );
      case 1:
        return say(
          "A 는 줄 끝으로 가고 B 가 처음 CPU 를 받습니다. 응답 1 입니다.",
          "A goes to the back of the line and B gets the CPU for the first time: response 1.",
        );
      case 2:
        return say(
          "C 도 첫 응답을 받았습니다. 셋 모두 2 안에 한 번씩 돌았습니다.",
          "C gets its first response too. All three have run once within 2.",
        );
      case 3:
        return say(
          "다시 A 차례입니다. 남은 양은 셋 모두 2 입니다.",
          "A's turn again. All three have 2 left.",
        );
      case 4:
        return say(
          "B 차례입니다. 퀀텀 1 을 쓰면 다시 줄 끝으로 갑니다.",
          "B's turn. After using its quantum of 1, it goes to the back again.",
        );
      case 5:
        return say(
          "C 차례입니다. 한 바퀴 돌 때마다 셋이 1 씩 줄어듭니다.",
          "C's turn. Each round takes 1 off all three.",
        );
      case 6:
        return say(
          "A 가 남은 1 을 돕니다. 이번 바퀴에서 셋이 차례로 끝납니다.",
          "A runs its last 1. In this round the three finish one after another.",
        );
      case 7:
        return say(
          "A 가 끝났습니다. 반환 7 로, 혼자 먼저 돌 때의 3 보다 깁니다.",
          "A finishes. Its turnaround is 7, longer than 3 when it ran first alone.",
        );
      case 8:
        return say(
          "B 가 8 에 끝나고, C 가 마지막 1 을 돕니다.",
          "B finishes at 8, and C runs its last 1.",
        );
      case 9:
        return say(
          "C 가 9 에 끝났습니다. 끝나는 시각은 FCFS 의 C 와 같습니다.",
          "C finishes at 9, the same time C finished under FCFS.",
        );
      default:
        return say(`${name} 차례입니다.`, `${name}'s turn.`);
    }
  });

  return [
    { label: say("입출력과 겹치기", "Overlapping I/O"), frames: io },
    { label: say("하나씩 끝까지", "One at a time"), frames: fcfs },
    { label: say("1 씩 번갈아", "Taking turns"), frames: rr },
  ];
}
