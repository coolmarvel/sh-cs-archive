// 자바 Thread.State 와 OS 상태 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const JAVA_THREAD_STATES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "자바 Thread.State 에서 운영체제 5상태 모델의 Ready 와 Running 을 하나로 합쳐 부르는 상태는?",
      en: "Which Java Thread.State value combines both Ready and Running from the five-state OS model?",
    },
    choices: [
      { ko: "NEW", en: "NEW" },
      { ko: "RUNNABLE", en: "RUNNABLE" },
      { ko: "BLOCKED", en: "BLOCKED" },
      { ko: "WAITING", en: "WAITING" },
    ],
    answer: 1,
    explanation: {
      ko: "Java SE 21 API 문서는 RUNNABLE 을 JVM 안에서 실행 중이지만 프로세서 같은 운영체제 자원을 기다리고 있을 수도 있는 상태로 정의한다. 즉 OS 의 Ready 와 Running 을 구분하지 않는다.",
      en: "The Java SE 21 docs define RUNNABLE as executing in the JVM while possibly waiting for OS resources such as the processor, merging OS Ready and Running.",
    },
  },
  {
    prompt: {
      ko: "자바 스레드가 소켓에서 input.read() 를 호출해 상대 패킷이 올 때까지 OS 커널 안에서 잠들어 있다. 이때 thread.getState() 가 돌려주는 값은?",
      en: "A Java thread calls socket input.read() and is put to sleep by the OS kernel waiting for network data. What does thread.getState() return?",
    },
    choices: [
      { ko: "BLOCKED", en: "BLOCKED" },
      { ko: "WAITING", en: "WAITING" },
      { ko: "RUNNABLE", en: "RUNNABLE" },
      { ko: "TIMED_WAITING", en: "TIMED_WAITING" },
    ],
    answer: 2,
    explanation: {
      ko: "Java SE 21 문서는 Thread.State 가 가상 머신 상태일 뿐 운영체제 스레드 상태를 나타내지 않는다고 명시한다. 자바 모니터 잠금이나 wait/park 이 아닌 OS 블로킹 I/O 대기 스레드는 JVM 관점에서 RUNNABLE 로 보인다.",
      en: "Java SE 21 Javadoc explicitly states that Thread.State are virtual machine states not reflecting OS thread states. Threads blocked in OS I/O still appear as RUNNABLE in Java.",
    },
  },
  {
    prompt: {
      ko: "자바에서 BLOCKED 상태와 WAITING 상태의 차이를 바르게 설명한 것은?",
      en: "Which statement accurately distinguishes BLOCKED from WAITING in Java?",
    },
    choices: [
      {
        ko: "BLOCKED 는 synchronized 모니터 잠금을 얻으려 기다리는 상태이고, WAITING 은 시간 제한 없이 Object.wait(), Thread.join(), LockSupport.park() 로 다른 스레드 동작을 기다리는 상태다",
        en: "BLOCKED waits to acquire a synchronized monitor lock, whereas WAITING waits indefinitely via Object.wait(), Thread.join() or LockSupport.park()",
      },
      {
        ko: "BLOCKED 는 디스크 I/O 전용 상태이고 WAITING 은 네트워크 I/O 전용 상태다",
        en: "BLOCKED is exclusively for disk I/O while WAITING is exclusively for network I/O",
      },
      {
        ko: "BLOCKED 는 Thread.sleep(1000) 을 부른 상태이고 WAITING 은 종료된 상태다",
        en: "BLOCKED results from Thread.sleep(1000) while WAITING means exited",
      },
      {
        ko: "BLOCKED 와 WAITING 은 같은 enum 상수의 별칭이다",
        en: "BLOCKED and WAITING are aliases for the exact same enum constant",
      },
    ],
    answer: 0,
    explanation: {
      ko: "Java SE 21 Thread.State 문서에 따라 BLOCKED 는 synchronized 블록이나 메서드에 진입(또는 wait 뒤 재진입)하기 위해 모니터 잠금을 기다릴 때, WAITING 은 시한 없는 wait/join/park 호출 때, TIMED_WAITING 은 sleep 이나 시한 있는 wait/join/park 호출 때 들어간다.",
      en: "Per Java SE 21 Thread.State docs, BLOCKED waits to enter or re-enter a synchronized monitor lock, WAITING waits without timeout via wait/join/park, and TIMED_WAITING waits with a timeout via sleep or timed wait/join/park.",
    },
  },
];
