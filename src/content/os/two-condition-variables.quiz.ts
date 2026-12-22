// 조건 변수 둘: 맞는 쪽만 깨우기 확인 퀴즈 (레슨 two-condition-variables).
import type { QuizQuestion } from "@/lib/quiz";

export const TWO_CONDITION_VARIABLES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "한 칸짜리 버퍼에서 while 반복문과 조건 변수 하나(cv), 그리고 signal(cv) 를 썼는데 생산자 1명과 소비자 2명이 모두 잠들어 멈췄다. 결정적인 원인은?",
      en: "A one-slot buffer uses while loops, one condition variable cv, and signal(cv), yet 1 producer and 2 consumers all end up asleep. What caused it?",
    },
    choices: [
      {
        ko: "while 반복문이 무한 루프에 빠져 잠금을 놓지 않았다",
        en: "The while loop spun forever without releasing the lock",
      },
      {
        ko: "값을 꺼낸 소비자가 부른 signal(cv) 가 생산자가 아니라 다른 소비자를 깨웠기 때문이다",
        en: "The signal(cv) called by a consumer after taking an item woke another consumer instead of the producer",
      },
      {
        ko: "생산자가 값을 넣을 때 버퍼 크기를 0 으로 덮어썼기 때문이다",
        en: "The producer overwrote the buffer capacity to 0 when inserting",
      },
      {
        ko: "pthread_cond_signal 은 한 프로그램에서 한 번만 부를 수 있기 때문이다",
        en: "pthread_cond_signal can only be called once per program",
      },
    ],
    answer: 1,
    explanation: {
      ko: "OSTEP 그림 30.11 의 상황이다. 생산자와 소비자가 같은 대기열 cv 에서 자므로 C1 이 꺼낸 뒤 부른 signal(cv) 가 P 대신 C2 를 깨울 수 있다. 깨어난 C2 는 빈 버퍼를 보고 다시 잠들고, 결국 셋 모두 잠들어 버린다.",
      en: "This is OSTEP Figure 30.11. Because producers and consumers share cv, C1's signal(cv) can wake C2 instead of P. C2 sees an empty buffer and sleeps again, leaving all three threads asleep.",
    },
  },
  {
    prompt: {
      ko: "생산자 소비자 버퍼에서 연산마다 스레드를 하나씩만 깨우면서도 모두 잠드는 교착을 없애는 방법은?",
      en: "How do you prevent the all-asleep stall in a producer-consumer buffer while still waking only one thread per operation?",
    },
    choices: [
      {
        ko: "조건 변수를 not_full 과 not_empty 둘로 나누어, 생산자는 not_empty 에, 소비자는 not_full 에 signal 한다",
        en: "Split into two condition variables not_full and not_empty: producers signal not_empty and consumers signal not_full",
      },
      {
        ko: "while 을 if 로 바꾸어 깨어난 스레드가 무조건 진행하게 한다",
        en: "Replace while with if so a woken thread always proceeds",
      },
      {
        ko: "버퍼 용량을 1 에서 2 로 늘리면 스레드 수와 무관하게 절대 멈추지 않는다",
        en: "Increase buffer capacity from 1 to 2, which prevents stalling for any thread count",
      },
      {
        ko: "뮤텍스를 두 개로 나누어 생산자와 소비자가 서로 다른 뮤텍스를 쓰게 한다",
        en: "Give producers and consumers two separate mutexes",
      },
    ],
    answer: 0,
    explanation: {
      ko: "대기열을 not_full(생산자)과 not_empty(소비자) 둘로 나누면 소비자의 signal 이 늘 생산자를, 생산자의 signal 이 늘 소비자를 깨운다. 용량을 2 로 늘려도 실험에서 3P 3C 는 조건 변수 하나와 signal 로 5번 모두 멈췄다.",
      en: "Splitting into not_full (producers) and not_empty (consumers) ensures consumers wake only producers and vice versa. Growing capacity to 2 still stalled 5/5 times with 3P 3C on a single CV with signal.",
    },
  },
  {
    prompt: {
      ko: "메모리 할당자처럼 스레드마다 기다리는 크기 조건이 달라 누구를 깨워야 할지 나누기 어려울 때 쓰는 covering condition 기법과 그 대가는?",
      en: "In a memory allocator where threads wait for different byte counts, what is the covering condition technique and its trade-off?",
    },
    choices: [
      {
        ko: "signal 대신 broadcast 로 모두 깨워 맞는 스레드가 반드시 깨어나게 하되, 조건이 안 맞는 스레드의 헛깨어남이 생긴다",
        en: "Use broadcast instead of signal so any eligible thread surely wakes, at the cost of wasted wakeups for threads that must sleep again",
      },
      {
        ko: "잠금을 없애고 스핀락으로 바꾸어 헛깨어남을 없앤다",
        en: "Remove the mutex and spin instead to avoid wasted wakeups",
      },
      {
        ko: "바이트 크기마다 별도 뮤텍스를 만들어 broadcast 가 필요 없게 한다",
        en: "Create one mutex per byte so broadcast is never needed",
      },
      {
        ko: "broadcast 는 조건이 참인 스레드만 골라 깨우므로 대가가 전혀 없다",
        en: "broadcast wakes only threads whose predicate is true, so it has no cost",
      },
    ],
    answer: 0,
    explanation: {
      ko: "covering condition 은 조건 변수 하나에 broadcast 로 대기 중인 모든 스레드를 깨우고 각자 while 로 자기 조건을 다시 보게 하는 방법이다. 안전하지만 조건이 아직 안 맞는 스레드까지 깨어나 잠금을 다투다 다시 잠드는 헛깨어남 비용이 든다.",
      en: "A covering condition broadcasts to all waiters and lets each thread re-check its own while loop. It guarantees progress, but threads whose condition is still false wake up, contend for the lock, and sleep again.",
    },
  },
  {
    prompt: {
      ko: "실험에서 조건 변수 둘(not_full, not_empty)과 signal 을 썼는데도 헛깨어남이 0 이 아니라 수백 ~ 수천 번 생겼다. 알맞은 설명은?",
      en: "In the experiment, even with two condition variables (not_full, not_empty) and signal, wasted wakeups were not zero. Why?",
    },
    choices: [
      {
        ko: "signal(not_empty) 가 가끔 not_full 에 잠든 생산자를 깨웠기 때문이다",
        en: "Because signal(not_empty) occasionally woke producers in not_full",
      },
      {
        ko: "Mesa 의미론 때문에 깨어난 소비자가 잠금을 얻기 전에 다른 소비자가 값을 먼저 가져가, 깨어난 소비자가 while 에서 다시 잠들었기 때문이다",
        en: "Under Mesa semantics, another consumer can take the item before the woken consumer re-acquires the lock, so the woken consumer sleeps again in while",
      },
      {
        ko: "조건 변수를 둘 쓰면 자동으로 broadcast 로 동작하기 때문이다",
        en: "Because using two condition variables automatically switches signal into broadcast",
      },
      {
        ko: "while 반복문이 조건을 거꾸로 검사했기 때문이다",
        en: "Because the while loop checked the opposite condition",
      },
    ],
    answer: 1,
    explanation: {
      ko: "조건 변수를 둘로 나누면 다른 쪽(생산자 대 소비자)을 잘못 깨우는 일은 사라지지만, 같은 쪽 소비자끼리의 Mesa 끼어들기는 여전히 일어난다. 깨어난 소비자가 잠금을 얻기 전에 이미 달리고 있던 소비자가 항목을 가져가면 깨어난 소비자는 다시 잠들게 된다.",
      en: "Two condition variables stop waking the wrong side (producer vs consumer), but two consumers can still race under Mesa semantics: an active consumer takes the item before the woken consumer gets the lock, sending the woken one back to sleep.",
    },
  },
];
