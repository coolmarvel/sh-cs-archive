// FCFS 와 호위 효과 확인 퀴즈 (OS-018).
import type { QuizQuestion } from "@/lib/quiz";

export const FCFS_AND_CONVOY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "도착 시각과 버스트가 A 는 0 과 6, B 는 1 과 3, C 는 2 와 1, D 는 3 과 2 인 프로세스 넷을 FCFS 로 돌린다. 평균 대기 시간은?",
      en: "A (arrival 0, burst 6), B (1, 3), C (2, 1) and D (3, 2) run under FCFS. What is the average waiting time?",
    },
    choices: [
      { ko: "4", en: "4" },
      { ko: "2.25", en: "2.25" },
      { ko: "4.75", en: "4.75" },
      { ko: "7.75", en: "7.75" },
    ],
    answer: 2,
    explanation: {
      ko: "A 가 0 에서 6 까지, B 가 6 에서 9 까지, C 가 9 에서 10 까지, D 가 10 에서 12 까지 돈다. 대기는 0, 5, 7, 7 이고 평균은 19 / 4 = 4.75 다. 7.75 는 평균 반환 시간, 4 는 SJF, 2.25 는 SRTF 의 평균 대기다. 버스트 1 인 C 가 7 을 기다린 것이 호위 효과다.",
      en: "A runs 0 to 6, B 6 to 9, C 9 to 10 and D 10 to 12. The waits are 0, 5, 7 and 7, so the average is 19 / 4 = 4.75. 7.75 is the average turnaround; 4 and 2.25 are the average waits of SJF and SRTF. C, with a burst of 1, waiting 7 is the convoy effect.",
    },
  },
  {
    prompt: {
      ko: "FCFS 의 호위 효과를 바르게 말한 것은?",
      en: "Which statement describes the convoy effect of FCFS?",
    },
    choices: [
      {
        ko: "짧은 작업 여럿이 무거운 작업 하나 뒤에 줄줄이 서서 오래 기다린다",
        en: "Several short jobs line up behind one heavy job and wait a long time",
      },
      {
        ko: "긴 작업이 뒤늦게 온 짧은 작업에 계속 밀려 차례를 받지 못한다",
        en: "A long job keeps being pushed aside by short jobs that arrive later and never gets a turn",
      },
      {
        ko: "작업마다 시간 조각을 나눠 주어 번갈아 돌린다",
        en: "Each job gets a slice of time and they take turns",
      },
      {
        ko: "잠금을 쥔 낮은 우선순위 작업 때문에 높은 작업이 기다린다",
        en: "A high-priority job waits because a low-priority job holds a lock",
      },
    ],
    answer: 0,
    explanation: {
      ko: "OSTEP 은 비교적 짧은 소비자 여럿이 무거운 소비자 하나 뒤에 줄을 서는 일을 호위 효과라고 부른다. 뒤늦은 짧은 작업에 계속 밀리는 것은 SRTF 의 기아, 시간 조각을 나누는 것은 라운드 로빈, 잠금 때문에 기다리는 것은 우선순위 역전 이야기다.",
      en: "OSTEP calls it the convoy effect when a number of relatively short consumers of a resource queue up behind a heavyweight one. Being pushed aside by later short jobs is SRTF's starvation, slicing time is round robin, and waiting on a lock is priority inversion.",
    },
  },
  {
    prompt: {
      ko: "버스트가 6, 3, 1, 2 인 A, B, C, D 가 시각 0 에 함께 와서 FCFS 로 돈다. 줄 선 차례가 A, B, C, D 일 때와 C, D, B, A 일 때의 평균 대기는?",
      en: "A, B, C and D with bursts 6, 3, 1 and 2 arrive together at time 0 and run under FCFS. What are the average waits when the line is A, B, C, D and when it is C, D, B, A?",
    },
    choices: [
      {
        ko: "둘 다 4.75: 일의 양이 같으면 차례와 상관없다",
        en: "4.75 both times: with the same amount of work the order does not matter",
      },
      { ko: "2.5 와 6.25", en: "2.5 and 6.25" },
      { ko: "6.25 와 4", en: "6.25 and 4" },
      { ko: "6.25 와 2.5", en: "6.25 and 2.5" },
    ],
    answer: 3,
    explanation: {
      ko: "A, B, C, D 차례면 대기가 0, 6, 9, 10 이라 평균 6.25, C, D, B, A 차례면 0, 1, 3, 6 이라 평균 2.5 다. 앞에 선 작업의 버스트는 뒤에 선 작업 수만큼 거듭 더해지므로, 짧은 작업을 앞에 세울수록 평균 대기가 준다.",
      en: "In the order A, B, C, D the waits are 0, 6, 9 and 10, an average of 6.25; in the order C, D, B, A they are 0, 1, 3 and 6, an average of 2.5. The burst of a job near the front is added once for every job behind it, so putting short jobs first lowers the average wait.",
    },
  },
  {
    prompt: {
      ko: "FIFO 줄 하나와 일꾼 하나인 작업 큐에 600, 300, 100, 200 ms 걸리는 일 A, B, C, D 를 이 차례로 한꺼번에 맡겼다. 100 ms 짜리 C 는 맡긴 지 얼마 뒤에 시작하나?",
      en: "Tasks A, B, C and D taking 600, 300, 100 and 200 ms are handed at once, in that order, to a job queue with one FIFO line and one worker. How long after being handed in does the 100 ms task C start?",
    },
    choices: [
      { ko: "약 100 ms", en: "About 100 ms" },
      { ko: "약 900 ms", en: "About 900 ms" },
      { ko: "바로", en: "Immediately" },
      { ko: "약 1000 ms", en: "About 1000 ms" },
    ],
    answer: 1,
    explanation: {
      ko: "일꾼은 하나이고 줄은 FIFO 라서, C 는 A 의 600 ms 와 B 의 300 ms 가 끝난 약 900 ms 뒤에 시작한다. 대기는 0, 600, 900, 1000 ms 로 평균 625 ms 이고, 짧은 것부터 맡기면 평균 대기가 250 ms 로 준다.",
      en: "There is one worker and the line is FIFO, so C starts about 900 ms later, after A's 600 ms and B's 300 ms. The waits are 0, 600, 900 and 1000 ms, an average of 625 ms; handing in the short tasks first cuts the average wait to 250 ms.",
    },
  },
];
