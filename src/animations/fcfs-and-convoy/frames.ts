// FCFS 와 호위 효과 (OS-018). 같은 작업 넷을 먼저 온 순서대로 하나씩 끝까지 돌린다. 세 시나리오:
//   arriving   묶음의 예제(A 0/6, B 1/3, C 2/1, D 3/2): 평균 대기 4.75, 버스트 1 인 C 가 7 을 기다린다
//   long       넷이 시각 0 에 함께 오고 가장 긴 A 가 맨 앞: 평균 대기 6.25
//   short      같은 넷이 함께 오되 짧은 차례(C, D, B, A): 평균 대기 2.5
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
} from "../scheduling-metrics/model";

export const LONG_FIRST: readonly Job[] = [
  { name: "A", arrival: 0, bursts: [6] },
  { name: "B", arrival: 0, bursts: [3] },
  { name: "C", arrival: 0, bursts: [1] },
  { name: "D", arrival: 0, bursts: [2] },
];
export const SHORT_FIRST: readonly Job[] = [
  { name: "C", arrival: 0, bursts: [1] },
  { name: "D", arrival: 0, bursts: [2] },
  { name: "B", arrival: 0, bursts: [3] },
  { name: "A", arrival: 0, bursts: [6] },
];

export type FcfsState = Picture;
export const describe = describePicture;

const HORIZON = 12;

export function scenarios(locale: Locale): Scenario<FcfsState>[] {
  const say = (ko: string, en: string) => (locale === "ko" ? ko : en);
  const build = (
    jobs: readonly Job[],
    caption: (p: Picture, k: number, last: number) => string,
  ) => {
    const pics = pictures("fcfs", jobs, HORIZON);
    return pics.map((p, k): Frame<FcfsState> => ({
      state: p,
      caption: caption(p, k, pics.length - 1),
    }));
  };
  const name = (p: Picture, i: number) => p.jobs[i].name;
  const sum = (p: Picture) => `(${p.waited.join(" + ")}) / ${p.jobs.length}`;

  const arriving = build(FOUR, (p, k, last) => {
    if (p.avg)
      return say(
        `평균 대기는 ${sum(p)} = ${fmt(p.avg.waiting)} 입니다.`,
        `Average wait: ${sum(p)} = ${fmt(p.avg.waiting)}.`,
      );
    if (k === last - 1)
      return say(
        `시각 ${p.t}. D 가 끝나 넷 모두 끝났습니다.`,
        `Time ${p.t}. D finishes, and all four are done.`,
      );
    if (p.finished.length) {
      const r = p.running!;
      return say(
        `시각 ${p.t}. ${name(p, p.finished[0])} 가 끝나고 ${name(p, r)} 가 CPU 를 받습니다. ${josa(p.waited[r], "을", "를")} 기다렸습니다.`,
        `Time ${p.t}. ${name(p, p.finished[0])} finishes and ${name(p, r)} gets the CPU after waiting ${p.waited[r]}.`,
      );
    }
    switch (p.t) {
      case 0:
        return say(
          "시각 0. A 가 도착해 바로 CPU 를 받습니다. 버스트는 6 입니다.",
          "Time 0. A arrives and gets the CPU at once. Its burst is 6.",
        );
      case 1:
        return say(
          "시각 1. B 가 와서 준비 큐에 섭니다. FCFS 는 A 를 멈추지 않습니다.",
          "Time 1. B arrives and joins the ready queue. FCFS does not stop A.",
        );
      case 2:
        return say(
          "시각 2. C 는 1 만 하면 되는데도 B 뒤에 섭니다.",
          "Time 2. C needs only 1, yet it lines up behind B.",
        );
      default:
        return say(
          `시각 ${p.t}. D 까지 와서 준비 큐에 셋이 섰습니다.`,
          `Time ${p.t}. D arrives too; three are waiting in the queue.`,
        );
    }
  });

  const long = build(LONG_FIRST, (p, k) => {
    if (p.avg)
      return say(
        `평균 대기 ${fmt(p.avg.waiting)}. 짧은 셋이 긴 A 뒤에 줄줄이 묶였습니다.`,
        `Average wait ${fmt(p.avg.waiting)}. The three short jobs were stuck behind the long A.`,
      );
    if (k === 0)
      return say(
        "넷이 시각 0 에 함께 왔고, 가장 긴 A 가 맨 앞에 섰습니다.",
        "All four arrive at time 0, and the longest, A, is at the front.",
      );
    if (p.running === null)
      return say(
        `시각 ${p.t}. 모두 끝났습니다. 대기는 ${p.waited.join(", ")} 입니다.`,
        `Time ${p.t}. All done. The waits are ${p.waited.join(", ")}.`,
      );
    const r = p.running;
    return say(
      `시각 ${p.t}. ${name(p, r)} 가 ${josa(p.waited[r], "을", "를")} 기다린 끝에 CPU 를 받습니다.`,
      `Time ${p.t}. ${name(p, r)} gets the CPU after waiting ${p.waited[r]}.`,
    );
  });

  const short = build(SHORT_FIRST, (p, k) => {
    if (p.avg)
      return say(
        `평균 대기 ${fmt(p.avg.waiting)}. 같은 넷인데 차례만 바꿔 대기가 크게 줄었습니다.`,
        `Average wait ${fmt(p.avg.waiting)}. Same four jobs, only the order changed, and waiting fell sharply.`,
      );
    if (k === 0)
      return say(
        "같은 넷이 함께 왔고, 이번에는 가장 짧은 C 가 맨 앞입니다.",
        "The same four arrive together; this time the shortest, C, is at the front.",
      );
    if (p.running === null)
      return say(
        `시각 ${p.t}. 모두 끝났습니다. 대기는 ${p.waited.join(", ")} 입니다.`,
        `Time ${p.t}. All done. The waits are ${p.waited.join(", ")}.`,
      );
    const r = p.running;
    return say(
      `시각 ${p.t}. ${name(p, r)} 가 ${josa(p.waited[r], "을", "를")} 기다린 끝에 CPU 를 받습니다.`,
      `Time ${p.t}. ${name(p, r)} gets the CPU after waiting ${p.waited[r]}.`,
    );
  });

  return [
    { label: say("도착 순서대로", "As they arrive"), frames: arriving },
    { label: say("긴 일이 앞", "Long job first"), frames: long },
    { label: say("짧은 일이 앞", "Short job first"), frames: short },
  ];
}
