// 스케줄링: 언제 고르고 무엇으로 재나 확인 퀴즈 (OS-018).
import type { QuizQuestion } from "@/lib/quiz";

export const SCHEDULING_METRICS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "비선점 스케줄러가 다음 프로세스를 고르는 때는?",
      en: "When does a nonpreemptive scheduler pick the next process?",
    },
    choices: [
      {
        ko: "기다리던 입출력이 끝나 프로세스가 준비 상태로 돌아올 때마다",
        en: "Every time a process returns to the ready state because its I/O completed",
      },
      {
        ko: "타이머 인터럽트가 울릴 때마다",
        en: "Every time the timer interrupt fires",
      },
      {
        ko: "도는 프로세스가 무언가를 기다리러 가거나 끝날 때만",
        en: "Only when the running process goes off to wait for something or ends",
      },
      {
        ko: "새 프로세스가 준비 큐에 들어올 때마다",
        en: "Every time a new process enters the ready queue",
      },
    ],
    answer: 2,
    explanation: {
      ko: "결정이 일어나는 네 경우 가운데 기다리러 갈 때와 끝날 때는 CPU 가 비어 반드시 골라야 한다. 이 둘에서만 고르는 것이 비선점(협력형)이다. 인터럽트로 준비 상태가 될 때나 입출력이 끝나 돌아올 때도 도는 프로세스를 밀어낼 수 있으면 선점형이고, 그러려면 타이머 인터럽트가 있어야 한다.",
      en: "Of the four decision points, waiting and ending leave the CPU free, so a choice is required. Choosing only at those two is nonpreemptive (cooperative). If the running process can also be pushed off when an interrupt makes it ready or when another process's I/O completes, the scheduler is preemptive, which needs a timer interrupt.",
    },
  },
  {
    prompt: {
      ko: "입출력이 없는 작업이 시각 2 에 와서 5 에 처음 CPU 를 받았고 11 에 끝났다. CPU 버스트는 4 다. 반환, 대기, 응답 시간은?",
      en: "A job with no I/O arrives at time 2, first gets the CPU at 5 and ends at 11. Its CPU burst is 4. What are its turnaround, waiting and response times?",
    },
    choices: [
      { ko: "반환 9, 대기 5, 응답 3", en: "Turnaround 9, waiting 5, response 3" },
      { ko: "반환 11, 대기 5, 응답 5", en: "Turnaround 11, waiting 5, response 5" },
      { ko: "반환 9, 대기 3, 응답 3", en: "Turnaround 9, waiting 3, response 3" },
      { ko: "반환 6, 대기 2, 응답 3", en: "Turnaround 6, waiting 2, response 3" },
    ],
    answer: 0,
    explanation: {
      ko: "반환은 끝 - 도착 = 11 - 2 = 9, 응답은 처음 CPU - 도착 = 5 - 2 = 3 이다. 입출력이 없으니 대기는 반환 - 버스트 = 9 - 4 = 5 다. 5 에서 11 까지 6 동안 4 만 돌았으니 중간에 2 만큼 밀려나 다시 기다렸고, 처음의 3 과 합쳐 5 가 된다.",
      en: "Turnaround is end - arrival = 11 - 2 = 9, and response is first CPU - arrival = 5 - 2 = 3. With no I/O, waiting is turnaround - burst = 9 - 4 = 5. It ran only 4 of the 6 units between 5 and 11, so it was pushed off and waited 2 more, which with the first 3 makes 5.",
    },
  },
  {
    prompt: {
      ko: "FCFS 에서 A 는 CPU 2, 입출력 3, CPU 2 를 하고 B 는 CPU 6 만 한다. 둘 다 시각 0 에 왔고 A 는 10 에 끝났다. A 의 대기 시간은?",
      en: "Under FCFS, A does CPU 2, I/O 3, CPU 2 and B does CPU 6 only. Both arrive at time 0 and A ends at 10. What is A's waiting time?",
    },
    choices: [
      { ko: "10", en: "10" },
      { ko: "6", en: "6" },
      { ko: "0", en: "0" },
      { ko: "3", en: "3" },
    ],
    answer: 3,
    explanation: {
      ko: "대기 시간은 준비 큐에 서 있던 시간만 센다. A 는 시각 5 에 입출력을 마치고 준비 큐에 섰지만 B 가 8 까지 돌아 3 을 기다렸다. 반환 10 은 CPU 4, 입출력 3, 대기 3 으로 나뉜다. 입출력 시간까지 대기로 세면 6 이 되는데, 그것은 잘못이다.",
      en: "Waiting time counts only time spent in the ready queue. A finished its I/O at time 5 and joined the queue, but B ran until 8, so A waited 3. Its turnaround of 10 splits into CPU 4, I/O 3 and waiting 3. Counting the I/O as waiting would give 6, which is wrong.",
    },
  },
  {
    prompt: {
      ko: "길이 3 인 작업 셋이 시각 0 에 함께 왔다. 하나씩 끝까지 돌리다가 1 씩 번갈아 돌리는 방식으로 바꾸면?",
      en: "Three jobs of length 3 arrive together at time 0. What happens when running them one at a time to the end is replaced by taking turns 1 unit each?",
    },
    choices: [
      {
        ko: "평균 응답과 평균 반환이 둘 다 준다",
        en: "Both the average response and the average turnaround drop",
      },
      {
        ko: "평균 응답은 3 에서 1 로 줄고, 평균 반환은 6 에서 8 로 는다",
        en: "The average response drops from 3 to 1, and the average turnaround rises from 6 to 8",
      },
      {
        ko: "평균 반환은 줄고 평균 응답은 는다",
        en: "The average turnaround drops and the average response rises",
      },
      {
        ko: "끝나는 차례가 같으니 세 잣대 모두 그대로다",
        en: "The order of finishing is the same, so all three yardsticks stay the same",
      },
    ],
    answer: 1,
    explanation: {
      ko: "번갈아 돌리면 B 와 C 가 시각 1 과 2 에 첫 차례를 받아 평균 응답이 (0 + 1 + 2) / 3 = 1 이 된다. 대신 셋이 7, 8, 9 에 끝나 평균 반환은 8 로, 하나씩 끝까지 돌릴 때(3, 6, 9 에 끝나 6)보다 길다. OSTEP 의 말대로 응답과 반환은 함께 좋게 할 수 없다.",
      en: "Taking turns gives B and C their first turn at times 1 and 2, so the average response is (0 + 1 + 2) / 3 = 1. In exchange all three finish at 7, 8 and 9, an average turnaround of 8, longer than running them to the end (finishing at 3, 6 and 9, an average of 6). As OSTEP says, response and turnaround cannot both be made good.",
    },
  },
];
