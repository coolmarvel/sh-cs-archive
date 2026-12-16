// CPU 스케줄링 비교 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CPU_SCHEDULING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "도착 시각과 버스트가 A 는 0 과 6, B 는 1 과 3, C 는 2 와 1, D 는 3 과 2 인 프로세스 넷을 FCFS 로 돌린다. 평균 대기 시간은?",
      en: "A (arrival 0, burst 6), B (1, 3), C (2, 1) and D (3, 2) run under FCFS. What is the average waiting time?",
    },
    choices: [
      { ko: "4.00", en: "4.00" },
      { ko: "4.75", en: "4.75" },
      { ko: "2.25", en: "2.25" },
      { ko: "7.75", en: "7.75" },
    ],
    answer: 1,
    explanation: {
      ko: "A 가 0 에서 6 까지, B 가 6 에서 9 까지, C 가 9 에서 10 까지, D 가 10 에서 12 까지 돈다. 대기는 0, 5, 7, 7 이고 평균은 19 / 4 = 4.75 다. 7.75 는 평균 반환 시간, 4.00 은 SJF, 2.25 는 SRTF 의 평균 대기다. 버스트 1 인 C 가 7 을 기다린 것이 호위 효과다.",
      en: "A runs 0 to 6, B 6 to 9, C 9 to 10 and D 10 to 12. The waits are 0, 5, 7 and 7, so the average is 19 / 4 = 4.75. 7.75 is the average turnaround; 4.00 and 2.25 are the average waits of SJF and SRTF. C, with a burst of 1, waiting 7 is the convoy effect.",
    },
  },
  {
    prompt: {
      ko: "SJF 와 SRTF 는 평균 대기 시간을 가장 짧게 만든다. 범용 운영체제가 이 정책을 그대로 쓰지 못하는 가장 큰 이유는?",
      en: "SJF and SRTF minimize the average waiting time. What mainly keeps a general-purpose OS from using them as they are?",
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
      ko: "OSTEP 은 스케줄러가 각 작업의 길이를 안다는 가정을 가장 나쁜 가정이라고 부른다. 그래서 지난 버스트의 지수 평균으로 다음 버스트를 짐작하거나, MLFQ 처럼 실행 모습을 보고 우선순위를 바꾼다. 정렬 비용은 작은 문제이고, SRTF 는 바로 선점하는 정책이다.",
      en: "OSTEP calls the assumption that the scheduler knows each job's length the worst one it could make. So the next burst is guessed with an exponential average of past bursts, or, as in MLFQ, priorities change with observed behavior. Sorting is a minor cost, and SRTF is itself a preemptive policy.",
    },
  },
  {
    prompt: {
      ko: "문맥 교환에 1ms 가 드는 시스템에서 RR 의 퀀텀을 10ms 에서 100ms 로 늘렸다. 맞는 설명은?",
      en: "On a system where a context switch costs 1 ms, the RR quantum goes from 10 ms to 100 ms. Which statement is right?",
    },
    choices: [
      {
        ko: "전환에 버리는 시간이 약 10% 에서 1% 아래로 줄지만, 대화형 작업이 차례를 기다리는 시간은 길어진다",
        en: "Time wasted on switches drops from about 10% to under 1%, but interactive jobs wait longer for their turn",
      },
      {
        ko: "전환 비용도 줄고 응답 시간도 줄어 손해가 없다",
        en: "Both the switch overhead and the response time drop, with no downside",
      },
      {
        ko: "퀀텀은 문맥 교환 비용과 관계가 없다",
        en: "The quantum has nothing to do with the cost of context switches",
      },
      {
        ko: "퀀텀이 길수록 RR 은 SJF 에 가까워진다",
        en: "The longer the quantum, the closer RR gets to SJF",
      },
    ],
    answer: 0,
    explanation: {
      ko: "OSTEP 의 예대로 10ms 퀀텀에 1ms 전환이면 약 10% 를 버리고, 100ms 로 늘리면 1% 아래로 비용이 분산된다. 대신 응답 시간이 나빠진다. 퀀텀이 모든 버스트보다 길면 RR 은 SJF 가 아니라 FCFS 가 된다. 레슨의 표에서 퀀텀 6 이 FCFS 와 같은 간트 차트를 냈다.",
      en: "In the OSTEP example a 10 ms quantum with a 1 ms switch wastes about 10%; at 100 ms the cost is amortized below 1%. Response time gets worse in exchange. A quantum longer than every burst turns RR into FCFS, not SJF: in the lesson's table, quantum 6 produced the same Gantt chart as FCFS.",
    },
  },
  {
    prompt: {
      ko: "리눅스에서 CPU 하나에 바쁜 루프 둘을 nice 0 과 nice 5 로 올렸다. 두 루프가 나눠 갖는 CPU 몫은 대략?",
      en: "On Linux, two busy loops share one CPU at nice 0 and nice 5. Roughly how do they split the CPU?",
    },
    choices: [
      { ko: "50% 와 50%: nice 는 순서만 바꾼다", en: "50% and 50%: nice only changes the order" },
      { ko: "95% 와 5%", en: "95% and 5%" },
      { ko: "75% 와 25%", en: "75% and 25%" },
      {
        ko: "nice 5 쪽은 nice 0 쪽이 끝날 때까지 전혀 돌지 않는다",
        en: "The nice 5 loop does not run at all until the nice 0 loop ends",
      },
    ],
    answer: 2,
    explanation: {
      ko: "커널 무게 표에서 nice 0 은 1024, nice 5 는 335 다. 1024 / (1024 + 335) 는 약 75.3% 다. sched(7) 은 nice 차이 1 이 1.25 배를 만든다고 적는다. 실험에서는 세 번 모두 75.2 ~ 75.4% 대 24.6 ~ 24.8% 가 나왔다. 전혀 돌지 않는 쪽은 SCHED_FIFO 같은 실시간 정책과 일반 정책 사이의 이야기다.",
      en: "In the kernel weight table nice 0 is 1024 and nice 5 is 335; 1024 / (1024 + 335) is about 75.3%. sched(7) says each step of nice difference is a factor of 1.25. The experiment measured 75.2 to 75.4% against 24.6 to 24.8% in all three runs. Not running at all is what happens between a real-time policy like SCHED_FIFO and a normal one.",
    },
  },
  {
    prompt: {
      ko: "리눅스에서 OpenJDK 21 의 HotSpot JVM 으로 플랫폼 스레드 10개에 우선순위 1 ~ 10 을 주고 CPU 하나에서 돌렸다. 기본 설정에서 일어나는 일은?",
      en: "On Linux with HotSpot (OpenJDK 21), ten platform threads get priorities 1 to 10 and run on one CPU. What happens with the default settings?",
    },
    choices: [
      {
        ko: "우선순위 10 스레드가 끝날 때까지 다른 스레드는 돌지 않는다",
        en: "No other thread runs until the priority 10 thread finishes",
      },
      {
        ko: "우선순위 10 이 SCHED_FIFO 99 로 바뀐다",
        en: "Priority 10 becomes SCHED_FIFO 99",
      },
      {
        ko: "루트가 아니면 setPriority 가 예외를 던진다",
        en: "setPriority throws unless the process is root",
      },
      {
        ko: "getPriority 는 준 값을 돌려주지만, JVM 이 값을 OS 에 넘기지 않아 CPU 몫은 고르다",
        en: "getPriority returns the value given, but the JVM does not pass it to the OS, so the CPU split stays even",
      },
    ],
    answer: 3,
    explanation: {
      ko: "HotSpot 의 ThreadPriorityPolicy 기본값 0 은 리눅스에서 스레드 우선순위를 무시한다. 실험에서 열 스레드가 9.0 ~ 10.7% 로 고르게 나눴다. -XX:ThreadPriorityPolicy=1 에 CAP_SYS_NICE 를 주면 nice 4 ~ -5 로 바뀌어 3.2% 에서 22.5% 까지 벌어졌다. 자바 21 API 는 범위와 스레드 그룹 상한만 약속한다.",
      en: "HotSpot's default ThreadPriorityPolicy of 0 ignores thread priorities on Linux. In the experiment the ten threads split the CPU evenly at 9.0 to 10.7%. With -XX:ThreadPriorityPolicy=1 and CAP_SYS_NICE they map to nice 4 to -5 and spread from 3.2% to 22.5%. The Java 21 API promises only the range and the thread group cap.",
    },
  },
  {
    prompt: {
      ko: "OSTEP 의 MLFQ 규칙 5 는 일정 시간 S 마다 모든 작업을 맨 위 큐로 올린다. 이 규칙이 푸는 문제는?",
      en: "What does Rule 5 of OSTEP's MLFQ (after some period S, move every job to the topmost queue) solve?",
    },
    choices: [
      {
        ko: "새로 온 짧은 작업을 가장 먼저 끝낸다",
        en: "It finishes newly arrived short jobs first",
      },
      {
        ko: "오래 도는 작업이 굶지 않게 하고, CPU 위주에서 대화형으로 바뀐 작업을 다시 제대로 대접한다",
        en: "Long-running jobs no longer starve, and a job that turned interactive gets treated as such again",
      },
      {
        ko: "문맥 교환 횟수를 줄인다",
        en: "It reduces the number of context switches",
      },
      {
        ko: "퀀텀 직전에 I/O 를 내 높은 우선순위를 지키는 속임수를 막는다",
        en: "It stops the trick of issuing I/O just before the quantum ends to keep a high priority",
      },
    ],
    answer: 1,
    explanation: {
      ko: "OSTEP 은 규칙 5 가 두 문제를 한 번에 푼다고 적는다. 맨 위 큐에 올라간 작업은 다른 작업과 라운드 로빈으로 CPU 를 나눠 굶지 않고, 대화형으로 바뀐 작업도 다시 높은 우선순위를 받는다. I/O 로 속이는 문제는 쓴 시간을 누적해 세는 규칙 4 가 막는다.",
      en: "OSTEP says Rule 5 solves two problems at once: jobs moved to the top queue share the CPU round-robin with the others and do not starve, and a job that became interactive gets a high priority again. Gaming with I/O is what Rule 4, which accumulates the time used, prevents.",
    },
  },
];
