// 다툴 때만 커널로: futex 확인 퀴즈 (레슨 futex).
import type { QuizQuestion } from "@/lib/quiz";

export const FUTEX_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "다툼이 없는 뮤텍스를 백만 번 잠그고 풀면 futex 시스템 호출은 몇 번 생기나?",
      en: "If an uncontended mutex is locked and unlocked a million times, how many futex system calls happen?",
    },
    choices: [
      {
        ko: "잠글 때마다 한 번씩 백만 번",
        en: "A million, one per lock",
      },
      {
        ko: "잠그기와 풀기마다 한 번씩 이백만 번",
        en: "Two million, one per lock and one per unlock",
      },
      {
        ko: "백만 번을 묶어 한 번",
        en: "One, batched for the whole million",
      },
      {
        ko: "뮤텍스 때문에 생기는 호출은 없다",
        en: "None caused by the mutex",
      },
    ],
    answer: 3,
    explanation: {
      ko: "다툼이 없으면 잠그기는 cmpxchg 하나로 0 을 1 로, 풀기는 xchg 하나로 1 을 0 으로 바꾸고 끝난다. 실험에서도 열 번 모두 futex 호출은 한 번뿐이었고, 호출을 하나하나 적어 본 다섯 번에서 그 한 번은 뮤텍스가 아니라 pthread_join 이 스레드의 끝을 기다린 호출이었다.",
      en: "Without contention, locking turns 0 into 1 with one cmpxchg and unlocking turns 1 into 0 with one xchg, and that is all. In the experiment all ten runs had exactly one futex call, and in the five runs where each call was logged it was pthread_join waiting for the thread to end, not the mutex.",
    },
  },
  {
    prompt: {
      ko: "glibc 의 보통 뮤텍스에서 futex 낱말이 2 라는 것은 무슨 뜻인가?",
      en: "In glibc's normal mutex, what does a futex word of 2 mean?",
    },
    choices: [
      {
        ko: "잠겼고, 기다리는 스레드가 있을 수 있다",
        en: "Locked, and there may be waiting threads",
      },
      {
        ko: "정확히 두 스레드가 기다리고 있다",
        en: "Exactly two threads are waiting",
      },
      {
        ko: "같은 스레드가 두 번 잠갔다",
        en: "The same thread locked it twice",
      },
      {
        ko: "주인이 죽었다",
        en: "The owner died",
      },
    ],
    answer: 0,
    explanation: {
      ko: "glibc 는 0 을 비어 있음, 1 을 잠겼고 기다림 없음, 1 보다 큰 값을 잠겼고 기다림이 있을 수 있음으로 쓴다. 기다리는 수를 세지 않으며, 깨어난 스레드도 다른 스레드가 기다릴지 몰라 2 를 쓴다. 그래서 기다리는 스레드가 없는데도 깨우기를 부르는 일이 생긴다.",
      en: "glibc uses 0 for free, 1 for locked with no waiters, and anything above 1 for locked with possible waiters. It does not count waiters, and even a woken thread writes 2 because others might be waiting. That is why a wake can be called when no thread is waiting.",
    },
  },
  {
    prompt: {
      ko: "FUTEX_WAIT 가 기대한 값을 함께 받는 까닭은?",
      en: "Why does FUTEX_WAIT take an expected value?",
    },
    choices: [
      {
        ko: "기다릴 시간을 정하려고",
        en: "To set how long to wait",
      },
      {
        ko: "몇 개의 스레드를 깨울지 정하려고",
        en: "To decide how many threads to wake",
      },
      {
        ko: "잠들기 직전에 낱말이 바뀌었으면 잠들지 않게 해서 깨우기를 잃지 않으려고",
        en: "So that it does not sleep if the word changed just before, and no wake-up is lost",
      },
      {
        ko: "커널이 낱말의 뜻을 알게 하려고",
        en: "So that the kernel knows what the word means",
      },
    ],
    answer: 2,
    explanation: {
      ko: "커널은 낱말을 읽고, 기대한 값과 견주고, 잠드는 일을 한 덩어리로 한다. 그 사이 푸는 쪽이 낱말을 바꾸고 깨우기를 먼저 불렀다면 값이 달라 EAGAIN 으로 바로 돌아오므로, 아무도 깨우지 않는 잠에 빠지지 않는다. 장면 셋째 시나리오가 이 경우다.",
      en: "The kernel reads the word, compares it with the expected value and sleeps as one indivisible step. If the unlocking side changed the word and called wake first, the value differs and the call returns EAGAIN at once, so the thread never falls into a sleep nobody will end. The scene's third scenario shows this case.",
    },
  },
  {
    prompt: {
      ko: "T1 이 뮤텍스를 풀며 FUTEX_WAKE(1) 로 잠든 T2 를 깨웠다. T2 는 어떻게 되나?",
      en: "T1 unlocks the mutex and wakes the sleeping T2 with FUTEX_WAKE(1). What happens to T2?",
    },
    choices: [
      {
        ko: "커널이 뮤텍스를 T2 에게 넘겨주므로 깨는 순간 주인이다",
        en: "The kernel hands the mutex to T2, so it is the owner the moment it wakes",
      },
      {
        ko: "xchg 로 다시 다투고, 그 사이 다른 스레드가 잠갔다면 또 잠든다",
        en: "It competes again with xchg, and sleeps again if another thread locked in the meantime",
      },
      {
        ko: "우선순위가 가장 높은 스레드만 깨므로 T2 는 늘 주인이 된다",
        en: "Only the highest-priority thread wakes, so T2 always becomes the owner",
      },
      {
        ko: "T1 이 다시 잠그기 전까지 아무도 잠글 수 없다",
        en: "Nobody can lock until T1 locks again",
      },
    ],
    answer: 1,
    explanation: {
      ko: "푸는 쪽은 낱말을 0 으로 만들고 하나를 깨울 뿐 주인 자리를 넘기지 않는다. 그래서 막 푼 스레드가 다시 먼저 잠글 수 있다. 깬 T2 는 xchg 로 2 를 써서 옛 값이 0 이어야 얻는다. FUTEX_WAKE 는 누구를 깨울지도, 우선순위가 높은 쪽을 먼저 깨운다는 것도 보장하지 않는다.",
      en: "The unlocking side sets the word to 0 and wakes one waiter, but does not hand over ownership. That is why the thread that just unlocked can lock again first. The woken T2 gets the lock only if its xchg writing 2 returns old value 0. FUTEX_WAKE guarantees neither which waiter wakes nor that a higher-priority waiter wakes first.",
    },
  },
];
