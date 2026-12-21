// 뮤텍스: 열쇠가 하나뿐인 방 확인 퀴즈 (레슨 mutex-basics).
import type { QuizQuestion } from "@/lib/quiz";

export const MUTEX_BASICS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "glibc 의 기본 뮤텍스 m 을 T1 이 쥐고 있을 때 T2 가 lock(m) 을 부른다. T2 에게는 무슨 일이 생기나?",
      en: "T1 holds m, a glibc mutex with default attributes, when T2 calls lock(m). What happens to T2?",
    },
    choices: [
      {
        ko: "오류 번호를 받고 바로 돌아와 다른 일을 한다",
        en: "It gets an error number back at once and does something else",
      },
      {
        ko: "T1 과 함께 임계 구역에 들어가고, 값은 운영체제가 맞춰 준다",
        en: "It enters the critical section together with T1, and the OS keeps the value right",
      },
      {
        ko: "m 을 얻을 수 있을 때까지 잠들어 기다리고, 그동안 CPU 를 쓰지 않는다",
        en: "It sleeps until m becomes available and uses no CPU meanwhile",
      },
      {
        ko: "m 이 풀렸는지 쉬지 않고 확인하느라 CPU 를 계속 쓴다",
        en: "It keeps the CPU busy checking over and over whether m is free",
      },
    ],
    answer: 2,
    explanation: {
      ko: "POSIX 는 이미 다른 스레드가 쥔 뮤텍스를 잠그려는 스레드가 얻을 수 있을 때까지 막힌다고 정한다. glibc 의 기본 뮤텍스에서 막힌 스레드는 기다림 상태로 잠들어 CPU 를 내놓는다. 실험에서 1 초를 기다린 T2 가 쓴 CPU 는 0.011 ms 를 넘지 않았다. 쉬지 않고 확인하는 것은 trylock 을 되부르는 반복이나 스핀락의 기다림이고, 잠들기 전에 잠깐 도는 잠금도 있다.",
      en: "POSIX says a thread locking a mutex that another thread holds blocks until it becomes available. With glibc's default mutex the blocked thread sleeps in the waiting state and gives up the CPU. In the experiment, T2 waited 1 second and used no more than 0.011 ms of CPU. Checking without pause is what a trylock loop or a spinlock does, and some locks spin briefly before sleeping.",
    },
  },
  {
    prompt: {
      ko: "T2 와 T3 이 lock(m) 에서 기다리는 중에 주인이 unlock(m) 을 부른다. 다음 주인은 누가 되나?",
      en: "T2 and T3 are waiting in lock(m) when the owner calls unlock(m). Who becomes the next owner?",
    },
    choices: [
      {
        ko: "스케줄링 정책이 정한다. 먼저 기다린 쪽이 먼저 얻는다는 약속은 없다",
        en: "The scheduling policy decides. There is no promise that the first to wait gets it first",
      },
      {
        ko: "언제나 가장 먼저 기다리기 시작한 스레드가 얻는다",
        en: "Always the thread that started waiting first",
      },
      {
        ko: "기다리는 스레드가 모두 얻기 전에는 방금 푼 스레드가 다시 잠글 수 없다",
        en: "The thread that just unlocked cannot lock again until every waiter has had a turn",
      },
      {
        ko: "스레드 번호가 가장 작은 스레드가 얻는다",
        en: "The thread with the smallest thread ID gets it",
      },
    ],
    answer: 0,
    explanation: {
      ko: "POSIX 는 풀 때 막힌 스레드가 있으면 스케줄링 정책이 누가 얻을지 정한다고만 적는다. 실험에서는 T1 이 풀고 바로 다시 잠그는 일을 되풀이해, T2 가 T1 의 10 ~ 828 번째 바퀴가 끝난 뒤에야 얻었다. glibc 의 풀기는 주인을 넘겨주지 않고 비운 뒤 하나를 깨울 뿐이다.",
      en: "POSIX only says that if threads are blocked at unlock time, the scheduling policy decides who acquires the mutex. In the experiment T1 kept unlocking and locking again, and T2 got the lock only after T1's round 10 to 828. glibc's unlock does not hand over ownership; it empties the lock and wakes one waiter.",
    },
  },
  {
    prompt: {
      ko: "세 스레드가 함께 같은 뮤텍스를 잠그려 하고, 주인은 안에서 1 만큼 머문다. 머무는 시간이 3 으로 늘면 줄에서 기다린 시간의 합은 어떻게 되나?",
      en: "Three threads try to lock the same mutex together, and each owner stays inside for 1. If the stay grows to 3, what happens to the total time spent waiting in line?",
    },
    choices: [
      {
        ko: "기다림은 잠금 수에만 달려 3 으로 그대로다",
        en: "Waiting depends only on the number of locks, so it stays 3",
      },
      {
        ko: "0 + 1 + 2 = 3 에서 0 + 3 + 6 = 9 로 세 배가 된다",
        en: "It triples, from 0 + 1 + 2 = 3 to 0 + 3 + 6 = 9",
      },
      {
        ko: "마지막 스레드의 기다림만 늘어 3 + 2 = 5 가 된다",
        en: "Only the last thread waits longer, so it becomes 3 + 2 = 5",
      },
      {
        ko: "스레드가 CPU 를 나눠 쓰므로 오히려 줄어든다",
        en: "It shrinks, because the threads share the CPU",
      },
    ],
    answer: 1,
    explanation: {
      ko: "주인이 안에 있는 동안 나머지는 모두 줄에서 기다리므로, 머무는 시간은 기다리는 스레드 수만큼 곱해진다. 장면의 둘째와 셋째 시나리오가 3 과 9 를 보여 준다. 실험에서도 50 µs 의 일을 잠금 안으로 옮기자 기다림의 합이 0.3 ~ 4.3 ms 에서 323.3 ~ 432.8 ms 로 늘었다. 그래서 임계 구역에는 꼭 필요한 일만 둔다.",
      en: "While the owner is inside, everyone else waits in line, so the stay is multiplied by the number of waiters. The second and third scenarios show 3 and 9. In the experiment, moving 50 µs of work inside the lock raised the total wait from 0.3 to 4.3 ms up to 323.3 to 432.8 ms. So keep only what is necessary in the critical section.",
    },
  },
  {
    prompt: {
      ko: "거친 잠금(뮤텍스 하나)과 잘게 나눈 잠금(자료마다 뮤텍스)에 대한 설명으로 맞는 것은?",
      en: "Which statement about coarse-grained locking (one mutex) and fine-grained locking (a mutex per piece of data) is right?",
    },
    choices: [
      {
        ko: "잘게 나눈 잠금은 언제나 더 빠르므로 처음부터 나누는 것이 좋다",
        en: "Fine-grained locking is always faster, so split from the start",
      },
      {
        ko: "뮤텍스는 임계 구역 안에서 쓰는 값을 알아서 모두 지켜 주므로 하나면 충분하다",
        en: "A mutex automatically guards every value used inside, so one is always enough",
      },
      {
        ko: "잘게 나누면 뮤텍스가 많아져도 교착 상태는 생기지 않는다",
        en: "Splitting into many mutexes can never cause a deadlock",
      },
      {
        ko: "큰 잠금 하나로 맞게 만든 뒤, 성능 문제가 드러난 곳만 나누는 것이 좋다",
        en: "Get it right with one big lock first, then split only where a performance problem shows up",
      },
    ],
    answer: 3,
    explanation: {
      ko: "OSTEP 은 동시성이 많다고 반드시 빠른 것은 아니라고 하고, 큰 잠금 하나로 시작해 필요할 때만 다듬으라고 권한다. 잘게 나누면 얻고 놓는 비용이 늘고, 여러 뮤텍스를 잡는 차례가 엇갈리면 교착 상태가 생길 수 있다. 뮤텍스는 값을 모르며, 같은 값을 만지는 모든 코드가 같은 뮤텍스를 써야 지켜진다.",
      en: "OSTEP says more concurrency is not necessarily faster and advises starting with one big lock and refining only when needed. Finer locks add acquire and release costs, and taking several mutexes in different orders can deadlock. A mutex knows nothing about values; a value is protected only if all code touching it uses the same mutex.",
    },
  },
];
