// SJF 와 SRTF: 짧은 일 먼저 확인 퀴즈 (OS-018).
import type { QuizQuestion } from "@/lib/quiz";

export const SJF_AND_SRTF_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "도착과 버스트가 A 0 과 6, B 1 과 3, C 2 와 1, D 3 과 2 인 프로세스 넷을 SRTF 로 돌린다. 선점 횟수와 평균 대기는?",
      en: "A (arrival 0, burst 6), B (1, 3), C (2, 1) and D (3, 2) run under SRTF. How many preemptions are there, and what is the average wait?",
    },
    choices: [
      { ko: "세 번, 2.25", en: "Three, 2.25" },
      { ko: "두 번, 2.25", en: "Two, 2.25" },
      { ko: "두 번, 4", en: "Two, 4" },
      { ko: "없음, 4.75", en: "None, 4.75" },
    ],
    answer: 1,
    explanation: {
      ko: "시각 1 에 3 이 남은 B 가 5 가 남은 A 를, 시각 2 에 1 이 남은 C 가 2 가 남은 B 를 밀어내 선점은 두 번이다. 대기는 A 6, B 1, C 0, D 2 라 평균 9 / 4 = 2.25 다. 4 는 선점 없는 SJF, 4.75 는 FCFS 의 평균 대기다.",
      en: "At time 1, B with 3 left preempts A with 5 left, and at time 2, C with 1 left preempts B with 2 left: two preemptions. The waits are A 6, B 1, C 0 and D 2, an average of 9 / 4 = 2.25. 4 is the average wait of nonpreemptive SJF and 4.75 that of FCFS.",
    },
  },
  {
    prompt: {
      ko: "길이를 안다면 SJF(모두 함께 왔을 때)와 SRTF 는 평균 대기 시간을 가장 짧게 만든다. 범용 운영체제가 이 정책을 그대로 쓰지 못하는 가장 큰 이유는?",
      en: "If lengths are known, SJF (when all jobs arrive together) and SRTF minimize the average waiting time. What mainly keeps a general-purpose OS from using them as they are?",
    },
    choices: [
      {
        ko: "준비 큐를 버스트 순으로 정렬하는 비용이 너무 크다",
        en: "Sorting the ready queue by burst costs too much",
      },
      {
        ko: "실행 중인 프로세스를 밀어낼 수 없다",
        en: "A running process cannot be preempted",
      },
      {
        ko: "프로세스가 넷 이하일 때만 최적이다",
        en: "They are optimal only for four processes or fewer",
      },
      {
        ko: "다음 CPU 버스트의 길이를 미리 알 수 없어, 지난 버스트로 짐작해야 한다",
        en: "The length of the next CPU burst is not known in advance and has to be guessed from past bursts",
      },
    ],
    answer: 3,
    explanation: {
      ko: "OSTEP 은 스케줄러가 각 작업의 길이를 안다는 가정을 아마 할 수 있는 가장 나쁜 가정이라고 부른다. 그래서 지난 버스트의 지수 평균으로 다음 버스트를 짐작하거나, MLFQ 처럼 지난 행동을 보고 우선순위를 바꾼다. 정렬 비용은 작은 문제이고, SRTF 는 그 자체가 선점하는 정책이다.",
      en: "OSTEP calls the assumption that the scheduler knows each job's length likely the worst one it could make. So the next burst is guessed with an exponential average of past bursts, or, as in MLFQ, priorities change with past behavior. Sorting is a minor cost, and SRTF is itself a preemptive policy.",
    },
  },
  {
    prompt: {
      ko: "5 짜리 A 가 시각 0 에 돌기 시작하고, 2 짜리 B, C, D 가 시각 1, 3, 5 에 온다. SRTF 의 평균 대기는 1.5 로 FCFS 의 3 보다 짧다. 이 평균이 감추는 것은?",
      en: "A, needing 5, starts at time 0, and B, C and D, needing 2 each, arrive at times 1, 3 and 5. SRTF's average wait is 1.5, shorter than FCFS's 3. What does this average hide?",
    },
    choices: [
      {
        ko: "A 혼자 6 을 기다렸고, 짧은 일이 끝없이 오면 A 는 영영 돌지 못한다",
        en: "A alone waited 6, and if short jobs kept coming A would never run",
      },
      {
        ko: "B, C, D 가 A 보다 오래 기다렸다",
        en: "B, C and D waited longer than A",
      },
      {
        ko: "SRTF 는 문맥 교환을 한 번도 하지 않았다",
        en: "SRTF never performed a context switch",
      },
      {
        ko: "FCFS 의 가장 긴 대기가 SRTF 보다 길었다",
        en: "FCFS's longest wait was longer than SRTF's",
      },
    ],
    answer: 0,
    explanation: {
      ko: "SRTF 에서 B, C, D 는 오자마자 돌아 대기가 0 이고, A 는 시각 1 에 밀려난 뒤 7 까지 6 을 기다렸다. FCFS 의 가장 긴 대기는 4 라서 오히려 SRTF 가 더 길다. 짧은 일이 끝없이 오면 A 는 차례를 받지 못하는데, 이것이 기아다.",
      en: "Under SRTF, B, C and D run as soon as they arrive and wait 0, while A, preempted at time 1, waits 6 until time 7. FCFS's longest wait is 4, so SRTF's is actually longer. If short jobs kept arriving, A would never get a turn: starvation.",
    },
  },
  {
    prompt: {
      ko: "일꾼 하나인 작업 큐의 줄을 짧은 일부터 꺼내는 우선순위 큐로 바꾸었다. 일꾼은 시작한 일을 멈추지 않는다. 600, 300, 100, 200 ms 짜리 일을 줄 세운 뒤 문을 열면 이 큐가 하는 스케줄링은?",
      en: "A job queue with one worker now uses a priority queue that hands out the shortest task first, and the worker never stops a task it has started. Tasks of 600, 300, 100 and 200 ms are queued, then the gate opens. What scheduling does it do?",
    },
    choices: [
      {
        ko: "더 짧은 일이 오면 도는 일을 멈추는 SRTF",
        en: "SRTF: it stops the running task when a shorter one arrives",
      },
      {
        ko: "맡긴 차례대로 하는 FCFS",
        en: "FCFS: it runs them in the order handed in",
      },
      {
        ko: "줄에 선 일 가운데 가장 짧은 것부터 끝까지 하는 SJF",
        en: "SJF: it runs the shortest queued task first, each to the end",
      },
      {
        ko: "100 ms 씩 번갈아 하는 라운드 로빈",
        en: "Round robin: they take turns, 100 ms each",
      },
    ],
    answer: 2,
    explanation: {
      ko: "우선순위 큐가 짧은 일부터 내주니 100, 200, 300, 600 ms 짜리 차례로 0, 100, 300, 600 ms 에 시작한다. 일꾼이 도는 일을 멈추지 않으므로 SRTF 가 아니라 비선점 SJF 다.",
      en: "The priority queue hands out the shortest task first, so the 100, 200, 300 and 600 ms tasks start at 0, 100, 300 and 600 ms. The worker never stops a running task, so this is nonpreemptive SJF, not SRTF.",
    },
  },
];
