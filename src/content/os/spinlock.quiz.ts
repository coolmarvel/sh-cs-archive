// 스핀락: 기다리며 도는 잠금 확인 퀴즈 (OS-011).
import type { QuizQuestion } from "@/lib/quiz";

export const SPINLOCK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "CPU 가 하나인데 잠금을 쥔 T1 이 임계 구역 안에서 밀려났습니다. 그 잠금을 기다리며 도는 T2 가 CPU 를 받으면?",
      en: "There is one CPU, and T1 is preempted inside its critical section while holding the lock. What happens when T2, spinning on that lock, gets the CPU?",
    },
    choices: [
      {
        ko: "곧 T1 이 다른 CPU 에서 잠금을 풀어 주므로 조금만 돈다",
        en: "T1 soon releases the lock from another CPU, so T2 spins only briefly",
      },
      {
        ko: "T2 가 잠금을 빼앗아 임계 구역에 들어간다",
        en: "T2 takes the lock away from T1 and enters the critical section",
      },
      {
        ko: "운영체제가 T2 를 잠재우고 T1 을 바로 깨운다",
        en: "The operating system puts T2 to sleep and wakes T1 right away",
      },
      {
        ko: "풀어 줄 T1 이 CPU 에 없으니 시간 조각이 끝날 때까지 헛돈다",
        en: "T1, the only one who can release it, is off the CPU, so T2 spins uselessly until its time slice ends",
      },
    ],
    answer: 3,
    explanation: {
      ko: "CPU 가 하나면 T1 은 T2 가 CPU 를 내놓아야 돌아올 수 있다. 스핀락은 스스로 CPU 를 내놓지 않으니 T2 는 시간 조각을 통째로 버린다. 스레드가 N 개면 N - 1 개의 조각을 버릴 수 있다고 OSTEP 은 설명한다.",
      en: "With one CPU, T1 can come back only after T2 gives up the CPU. A spinlock never gives it up on its own, so T2 wastes its whole time slice. OSTEP notes that with N threads, N - 1 time slices may be wasted.",
    },
  },
  {
    prompt: {
      ko: "test-and-set 으로 만든 단순한 스핀락의 평가로 맞는 것은?",
      en: "Which evaluation of a simple test-and-set spinlock is right?",
    },
    choices: [
      {
        ko: "서로 막아 주기는 맞지만, 기다린 스레드가 언젠가 들어간다는 공평함은 보장하지 않는다",
        en: "It provides mutual exclusion, but it does not guarantee fairness, that a waiting thread will eventually get in",
      },
      {
        ko: "기다린 차례대로 들어가게 해 주지만 서로 막아 주지는 못한다",
        en: "It lets threads in in the order they waited, but it does not provide mutual exclusion",
      },
      {
        ko: "CPU 하나에서 가장 빠르고, CPU 가 여럿이면 쓸 수 없다",
        en: "It is fastest on one CPU and unusable on several",
      },
      {
        ko: "기다리는 동안 CPU 를 쓰지 않는다",
        en: "It uses no CPU while waiting",
      },
    ],
    answer: 0,
    explanation: {
      ko: "한 번에 한 스레드만 들어가니 맞는 잠금이다. 하지만 다툼이 심하면 어떤 스레드는 영영 돌기만 할 수 있어 공평하지 않다. 기다리는 동안 CPU 를 쓰며, CPU 하나에서 가장 아프고, CPU 가 여럿이고 스레드 수가 CPU 수쯤이면 쓸 만하다.",
      en: "Only one thread gets in at a time, so it is a correct lock. Under heavy contention, though, a thread may spin forever, so it is not fair. It burns CPU while waiting; it hurts most on one CPU and works reasonably well on several CPUs when there are about as many threads as CPUs.",
    },
  },
  {
    prompt: {
      ko: "잠금이 잡혀 있을 때 sched_yield 로 양보하는 방식의 약점은?",
      en: "What is the weakness of yielding with sched_yield when the lock is taken?",
    },
    choices: [
      {
        ko: "양보한 스레드는 다시는 CPU 를 받지 못한다",
        en: "A thread that yields never gets the CPU again",
      },
      {
        ko: "스레드가 많으면 차례로 돌아와 확인하고 양보하느라 문맥 교환이 쌓이고, 굶주림도 막지 못한다",
        en: "With many threads, each comes back, checks and yields, so context switches pile up, and starvation is not prevented",
      },
      {
        ko: "양보하면 잠금이 저절로 풀린다",
        en: "Yielding releases the lock automatically",
      },
      {
        ko: "버리는 시간이 스핀락보다 늘어난다",
        en: "It wastes more time than a spinlock",
      },
    ],
    answer: 1,
    explanation: {
      ko: "양보하면 도는 시간은 줄지만, 100 개가 다투면 쥔 스레드가 밀려날 때마다 99 개가 차례로 확인하고 양보한다. 문맥 교환 비용이 쌓이고 계속 양보만 하다 굶는 스레드도 생길 수 있다. 리눅스 설명서는 sched_yield 를 실시간 정책을 위한 것이라고 적는다.",
      en: "Yielding cuts the spinning, but with 100 contenders, every time the holder is preempted the other 99 each check and yield. Context-switch costs pile up, and a thread can starve, yielding forever. The Linux manual says sched_yield is meant for real-time policies.",
    },
  },
  {
    prompt: {
      ko: "두 단계 잠금은 어떻게 기다리나요?",
      en: "How does a two-phase lock wait?",
    },
    choices: [
      {
        ko: "두 잠금을 차례로 잡아야 들어간다",
        en: "It must take two locks in turn before entering",
      },
      {
        ko: "잠들었다가 깨어나면 다시 잠든다",
        en: "It sleeps, and after waking it sleeps again",
      },
      {
        ko: "처음에는 잠시 돌며 잠금이 곧 풀리기를 바라고, 그래도 못 얻으면 잠든다",
        en: "It first spins for a while hoping the lock is released soon, and goes to sleep if it still has not got it",
      },
      {
        ko: "CPU 둘에서 번갈아 돈다",
        en: "It spins on two CPUs in turn",
      },
    ],
    answer: 2,
    explanation: {
      ko: "특히 잠금이 곧 풀릴 참이면 도는 것이 쓸모 있다. 두 단계 잠금은 첫 단계에서 잠시 돌고, 얻지 못하면 둘째 단계에서 잠들었다가 풀릴 때 깨어난다. OSTEP 은 두 단계 잠금이 더 나은지가 하드웨어, 스레드 수, 일의 모양에 달렸다고 적는다.",
      en: "Spinning can be useful, particularly if the lock is about to be released. A two-phase lock spins in the first phase and, failing that, sleeps in the second until the lock is free. OSTEP says whether it works better depends on the hardware, the number of threads and the workload.",
    },
  },
];
