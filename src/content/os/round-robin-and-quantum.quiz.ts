// 라운드 로빈과 퀀텀 크기 확인 퀴즈 (OS-018).
import type { QuizQuestion } from "@/lib/quiz";

export const ROUND_ROBIN_AND_QUANTUM_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "문맥 교환에 1 ms 가 드는 시스템에서 RR 의 퀀텀을 10 ms 에서 100 ms 로 늘렸습니다. 맞는 설명은?",
      en: "On a system where a context switch costs 1 ms, the RR quantum goes from 10 ms to 100 ms. Which statement is right?",
    },
    choices: [
      {
        ko: "전환 비용도 줄고 응답 시간도 줄어 손해가 없다",
        en: "Both the switch overhead and the response time drop, with no downside",
      },
      {
        ko: "퀀텀은 문맥 교환 비용과 관계가 없다",
        en: "The quantum has nothing to do with the cost of context switches",
      },
      {
        ko: "전환에 버리는 시간이 약 10% 에서 1% 아래로 줄지만, 대화형 작업이 차례를 기다리는 시간은 길어진다",
        en: "Time wasted on switches drops from about 10% to under 1%, but interactive jobs wait longer for their turn",
      },
      {
        ko: "퀀텀이 길수록 RR 은 SJF 에 가까워진다",
        en: "The longer the quantum, the closer RR gets to SJF",
      },
    ],
    answer: 2,
    explanation: {
      ko: "OSTEP 의 예대로 10 ms 퀀텀에 1 ms 전환이면 약 10% 를 버리고, 100 ms 로 늘리면 1% 아래로 비용이 나뉜다. 대신 응답 시간이 나빠진다. 퀀텀이 모든 버스트 이상이면 RR 은 SJF 가 아니라 FCFS 가 된다. 장면의 퀀텀 6 이 FCFS 와 같은 간트 차트를 냈다.",
      en: "In the OSTEP example a 10 ms quantum with a 1 ms switch wastes about 10%; at 100 ms the cost is amortized below 1%. Response time gets worse in exchange. A quantum at least as long as every burst turns RR into FCFS, not SJF: in the scene, quantum 6 produced the same Gantt chart as FCFS.",
    },
  },
  {
    prompt: {
      ko: "이 레슨의 예제 넷에서 퀀텀을 6 에서 1 로 줄였습니다(문맥 교환 비용은 0 으로 칩니다). 맞는 것은?",
      en: "In this lesson's four-job example the quantum goes from 6 down to 1, with context switches counted as free. Which is true?",
    },
    choices: [
      {
        ko: "평균 응답은 4.75 에서 0.75 로 줄고, CPU 를 쓰는 작업이 바뀐 횟수는 3 번에서 9 번으로 는다",
        en: "The average response drops from 4.75 to 0.75, and the number of times the CPU changes jobs rises from 3 to 9",
      },
      { ko: "선점이 6 번에서 0 번으로 준다", en: "Preemptions drop from 6 to 0" },
      {
        ko: "평균 반환이 7.75 에서 12 로 는다",
        en: "The average turnaround rises from 7.75 to 12",
      },
      { ko: "간트 차트가 FCFS 와 같아진다", en: "The Gantt chart becomes the same as FCFS" },
    ],
    answer: 0,
    explanation: {
      ko: "퀀텀 1 은 응답 0.75, 선점 6 번, 전환 9 번이고, 퀀텀 6 은 응답 4.75, 선점 0 번, 전환 3 번이다. FCFS 와 같은 것은 퀀텀 6 쪽이고, 평균 반환은 오히려 7.75 에서 6.75 로 줄었다. 실제 시스템이라면 늘어난 전환마다 비용을 치른다.",
      en: "Quantum 1 gives a response of 0.75 with 6 preemptions and 9 switches; quantum 6 gives 4.75 with no preemptions and 3 switches. It is quantum 6 that matches FCFS, and the average turnaround actually fell from 7.75 to 6.75. On a real system every extra switch has a cost.",
    },
  },
  {
    prompt: {
      ko: "RR 의 퀀텀을 모든 작업의 버스트보다 길게 잡으면 어떤 정책과 같아지나?",
      en: "If the RR quantum is longer than every job's burst, which policy does RR become?",
    },
    choices: [
      { ko: "SJF", en: "SJF" },
      { ko: "SRTF", en: "SRTF" },
      { ko: "우선순위 스케줄링", en: "Priority scheduling" },
      { ko: "FCFS", en: "FCFS" },
    ],
    answer: 3,
    explanation: {
      ko: "모두 퀀텀 안에 끝나니 아무도 밀려나지 않고, 준비 큐에 선 차례대로 끝까지 돈다. 그것이 FCFS 다. UIC 강의 노트도 퀀텀이 충분히 크면 RR 이 FCFS 로 줄어든다고 적는다.",
      en: "Every job finishes within its quantum, so nobody is preempted and jobs run to completion in queue order, which is FCFS. The UIC notes also say a large enough quantum reduces RR to FCFS.",
    },
  },
  {
    prompt: {
      ko: "리눅스의 SCHED_RR 퀀텀에 대해 맞는 것은?",
      en: "Which is true of the SCHED_RR quantum on Linux?",
    },
    choices: [
      {
        ko: "모든 보통 프로세스도 100 ms 씩 번갈아 돈다",
        en: "Every ordinary process also takes turns in 100 ms slices",
      },
      {
        ko: "sched_rr_timeslice_ms 파일에 밀리초로 보이고 기본값은 100 이다",
        en: "The sched_rr_timeslice_ms file shows it in milliseconds, and the default is 100",
      },
      {
        ko: "더 높은 스레드에 밀렸다가 돌아오면 퀀텀을 처음부터 다시 받는다",
        en: "After being preempted by a higher thread, it gets a whole new quantum on return",
      },
      {
        ko: "퀀텀은 1 ms 로 고정되어 바꿀 수 없다",
        en: "The quantum is fixed at 1 ms and cannot be changed",
      },
    ],
    answer: 1,
    explanation: {
      ko: "sched_rr_get_interval(2) 은 리눅스 3.9 부터 이 파일이 퀀텀을 밀리초로 보이며 기본값이 100 이라고 적고, 이 PC 에서도 100 이었다. sched(7) 에 따르면 밀렸다 돌아온 스레드는 남은 퀀텀만 마저 쓴다. 보통 프로세스(SCHED_OTHER)는 고정 퀀텀이 아니라 EEVDF 가 정한 시간 조각을 쓴다.",
      en: "sched_rr_get_interval(2) says that since Linux 3.9 this file shows the quantum in milliseconds with a default of 100, and it read 100 on this PC too. Per sched(7), a preempted thread resumes with only the unexpired part of its quantum. Ordinary processes (SCHED_OTHER) use time slices set by EEVDF, not a fixed quantum.",
    },
  },
];
