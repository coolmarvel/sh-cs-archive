// 우선순위 스케줄링, 기아와 에이징 확인 퀴즈 (OS-018).
import type { QuizQuestion } from "@/lib/quiz";

export const PRIORITY_AND_AGING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "작은 수가 높은 선점형 우선순위 스케줄러에서 우선순위 3 인 A 가 돌고 있습니다. 우선순위 1 인 B 가 도착하면?",
      en: "Under a preemptive priority scheduler where a smaller number means higher priority, A (priority 3) is running. What happens when B (priority 1) arrives?",
    },
    choices: [
      {
        ko: "A 가 끝날 때까지 B 는 준비 큐에서 기다린다",
        en: "B waits in the ready queue until A finishes",
      },
      {
        ko: "B 가 바로 CPU 를 받고, A 는 준비 큐로 돌아간다",
        en: "B gets the CPU at once and A goes back to the ready queue",
      },
      { ko: "A 와 B 가 퀀텀마다 번갈아 돈다", en: "A and B alternate, one quantum each" },
      { ko: "B 의 우선순위가 3 으로 내려간다", en: "B's priority drops to 3" },
    ],
    answer: 1,
    explanation: {
      ko: "선점형에서는 더 높은 작업이 오는 즉시 CPU 를 넘긴다. 장면의 1단계와 같다. 끝날 때까지 기다리는 것은 비선점형의 모습이고, 그때는 높은 B 가 낮은 A 를 기다리게 된다.",
      en: "A preemptive scheduler hands over the CPU the moment a higher job arrives, as in step 1 of the scene. Waiting until A finishes is the nonpreemptive behavior, where the higher B ends up waiting for the lower A.",
    },
  },
  {
    prompt: {
      ko: "윈도우 스레드의 우선순위 31 과 리눅스 nice -20 에 대해 맞는 것은?",
      en: "Which is true of Windows thread priority 31 and Linux nice -20?",
    },
    choices: [
      {
        ko: "둘 다 그 시스템에서 가장 낮은 값이다",
        en: "Both are the lowest value on their system",
      },
      { ko: "31 은 가장 낮고, -20 은 가장 높다", en: "31 is the lowest and -20 the highest" },
      { ko: "31 은 가장 높고, -20 은 가장 낮다", en: "31 is the highest and -20 the lowest" },
      {
        ko: "둘 다 그 시스템에서 가장 유리한 값이다",
        en: "Both are the most favorable value on their system",
      },
    ],
    answer: 3,
    explanation: {
      ko: "윈도우는 0 ~ 31 에서 큰 수가 높고, 리눅스 nice 는 -20 ~ 19 에서 작은 수가 유리하다. 숫자의 방향에는 정해진 약속이 없으니, 수를 보기 전에 어느 쪽이 높은지부터 확인한다.",
      en: "Windows uses 0 to 31 with larger meaning higher, while Linux nice runs from -20 to 19 with smaller being more favorable. There is no agreed direction, so check which way is up before reading the number.",
    },
  },
  {
    prompt: {
      ko: "장면의 에이징 규칙(준비 큐에서 2 를 기다릴 때마다 수를 1 줄임)에서, 우선순위 3 인 작업이 시각 1 부터 줄곧 기다립니다. 우선순위가 0 이 되는 시각은?",
      en: "Under the scene's aging rule (1 off the number for every 2 spent in the ready queue), a job at priority 3 waits from time 1 onward. When does its priority reach 0?",
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "5", en: "5" },
      { ko: "7", en: "7" },
      { ko: "9", en: "9" },
    ],
    answer: 2,
    explanation: {
      ko: "시각 3 에 2, 5 에 1, 7 에 0 이 된다. 장면에서 A 는 시각 7 에 0 이 되어 우선순위 1 인 D 보다 먼저 돌았고, 대기는 9 에서 6 으로 줄었다.",
      en: "It becomes 2 at time 3, 1 at time 5 and 0 at time 7. In the scene A reached 0 at time 7 and ran before D, at priority 1, cutting its wait from 9 to 6.",
    },
  },
  {
    prompt: {
      ko: "선점형 우선순위 스케줄에서 평균 대기는 2.75 인데, 가장 먼저 온 낮은 작업 하나가 9 를 기다렸습니다. 높은 작업이 더 들어오면 그 작업은 영영 돌지 못할 수 있습니다. 이 문제를 가장 직접 푸는 방법은?",
      en: "In a preemptive priority schedule the average wait is 2.75, but one low-priority job that arrived first waited 9. With more high-priority arrivals it might never run. What addresses this most directly?",
    },
    choices: [
      { ko: "퀀텀을 줄인다", en: "Shorten the quantum" },
      {
        ko: "기다린 시간만큼 우선순위를 올리는 에이징을 넣는다",
        en: "Add aging, raising priority with time spent waiting",
      },
      {
        ko: "평균 대기가 더 짧은 SRTF 로 바꾼다",
        en: "Switch to SRTF, which has a shorter average wait",
      },
      { ko: "우선순위 숫자의 방향을 뒤집는다", en: "Flip the direction of the priority numbers" },
    ],
    answer: 1,
    explanation: {
      ko: "이것이 기아이고, 흔한 해법이 에이징이다. 퀀텀은 같은 우선순위끼리 나눌 때의 이야기이고, SRTF 도 짧은 작업이 계속 오면 긴 작업을 굶긴다. 숫자의 방향은 표기일 뿐 순서를 바꾸지 않는다.",
      en: "This is starvation, and the common fix is aging. A quantum only matters when sharing among equals, and SRTF also starves long jobs when short ones keep coming. The direction of the numbers is just notation and changes no order.",
    },
  },
];
