import type { QuizQuestion } from "@/lib/quiz";

export const TRYLOCK_AND_LIVELOCK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "T2 가 B 를 잠근 뒤 A 를 pthread_mutex_trylock 으로 시도해 EBUSY 를 받았다. 교착 상태를 끊으려면 T2 가 반드시 해야 할 다음 행동은?",
      en: "T2 holds B, calls pthread_mutex_trylock(A), and receives EBUSY. What must T2 do next to break a potential deadlock?",
    },
    choices: [
      {
        ko: "B 를 쥔 채로 A 가 풀릴 때까지 trylock(A) 를 무한 반복한다",
        en: "Keep holding B and call trylock(A) in a tight loop until A is free",
      },
      {
        ko: "이미 쥔 B 를 스스로 unlock 하고 물러섰다가 다시 시도한다",
        en: "Voluntarily unlock B, back off, and retry from the beginning",
      },
      {
        ko: "A 의 소유 스레드에 시그널을 보내 잠금을 빼앗는다",
        en: "Send a signal to A's owner to steal the lock",
      },
      {
        ko: "A 를 잠그지 않고 공유 데이터를 바로 수정한다",
        en: "Modify the shared data without holding A",
      },
    ],
    answer: 1,
    explanation: {
      ko: "B 를 쥔 채 A 만 계속 trylock 하면 B 를 기다리는 T1 이 여전히 막혀 교착이 풀리지 않는다. 실패 시 이미 쥔 B 를 스스로 내려놓아야 비선점 조건이 깨지고 상대 스레드가 진행할 수 있다.",
      en: "Spinning on trylock(A) while keeping B still blocks T1 forever. T2 must release B voluntarily on failure to break no preemption and let T1 proceed.",
    },
  },
  {
    prompt: {
      ko: "교착 상태(deadlock)와 라이브락(livelock)의 차이를 가장 바르게 설명한 것은?",
      en: "Which statement best describes the difference between deadlock and livelock?",
    },
    choices: [
      {
        ko: "교착 상태는 스레드들이 막혀 잠든 채 진전이 없고, 라이브락은 스레드들이 계속 움직이고 상태를 바꾸면서도 진전이 없다",
        en: "In deadlock threads are blocked and idle with no progress; in livelock threads keep running and changing state yet still make no progress",
      },
      {
        ko: "교착 상태는 CPU 가 하나일 때만 생기고, 라이브락은 코어가 여럿일 때만 생긴다",
        en: "Deadlock happens only on one CPU; livelock happens only on multi-core CPUs",
      },
      {
        ko: "라이브락은 상호 배제가 없을 때만 생긴다",
        en: "Livelock occurs only without mutual exclusion",
      },
      {
        ko: "라이브락은 잠금을 순서대로 잡을 때 가장 자주 생긴다",
        en: "Livelock happens most often when using strict lock ordering",
      },
    ],
    answer: 0,
    explanation: {
      ko: "교착 상태의 스레드는 futex 등에서 잠들어 CPU 를 쓰지 않는다. 반면 라이브락은 두 스레드가 계속 잠그기, 실패, 내려놓기, 재시도를 되풀이하며 움직이는데도 일이 앞으로 나아가지 못하는 상태다.",
      en: "Deadlocked threads sleep passively with no CPU work. Livelocked threads keep executing lock, fail, unlock, and retry in lockstep without making forward progress.",
    },
  },
  {
    prompt: {
      ko: "시간 제한 잠금 실험에서 평균 대기 시간이 더 긴 무작위 1 ~ 49 ms(평균 25 ms)가 고정 10 ms 보다 오히려 약 1.7배 빠르게 끝난 까닭은?",
      en: "In the timed-lock experiment, why did random 1 to 49 ms back-off (mean 25 ms) finish about 1.7x faster than fixed 10 ms back-off?",
    },
    choices: [
      {
        ko: "무작위 함수를 부르면 커널이 스레드 우선순위를 높여 주기 때문이다",
        en: "Calling a random function boosts kernel thread priority",
      },
      {
        ko: "두 스레드가 깨어나는 시각이 어긋나며 같은 박자 충돌과 20 ms 시간 초과 횟수가 크게 줄었기 때문이다",
        en: "Staggered wake-up times broke lockstep symmetry and sharply reduced repeated 20 ms timeouts",
      },
      {
        ko: "무작위 대기는 실패해도 첫 잠금을 내려놓지 않기 때문이다",
        en: "Random back-off skips unlocking the first lock on failure",
      },
      {
        ko: "고정 10 ms 는 POSIX 에서 허용되지 않아 매번 오류가 났기 때문이다",
        en: "Fixed 10 ms delays are rejected by POSIX",
      },
    ],
    answer: 1,
    explanation: {
      ko: "고정 10 ms 는 두 스레드가 동시에 깨어나 또 부딪치면서 20 ms 시간 초과를 35 ~ 44회 겪었다. 무작위 백오프는 박자를 어긋나게 해 시간 초과를 13 ~ 15회로 줄였기 때문에 전체 시간이 훨씬 짧았다.",
      en: "Fixed 10 ms caused lockstep collisions and 35 to 44 timeouts of 20 ms each. Random back-off staggered the threads, cutting timeouts to 13 to 15 and finishing much sooner.",
    },
  },
  {
    prompt: {
      ko: "첫 잠금 A 를 잡은 직후 결제 API 를 호출하고, 그 뒤에 둘째 잠금 B 를 trylock 으로 시도해 실패하면 A 를 놓고 재시도하는 코드를 짰다. 이 설계의 치명적 문제는?",
      en: "Code acquires lock A, calls an external payment API, then tries lock B with trylock and retries from the top on failure. What is the fatal flaw?",
    },
    choices: [
      {
        ko: "trylock 이 B 에 대해 EDEADLK 를 돌려준다",
        en: "trylock returns EDEADLK for lock B",
      },
      {
        ko: "B 획득 실패로 재시도할 때마다 이미 수행한 결제 API 가 중복 호출될 수 있다",
        en: "Each retry after failing on B can invoke the non-reversible payment API multiple times",
      },
      {
        ko: "외부 API 를 부르면 A 가 자동으로 해제된다",
        en: "Calling an external API automatically unlocks A",
      },
      {
        ko: "trylock 은 A 와 B 를 같은 순서로만 잠글 수 있다",
        en: "trylock only works when locks are acquired in ascending order",
      },
    ],
    answer: 1,
    explanation: {
      ko: "trylock 물러서기는 실패한 시도의 일을 버리고 처음부터 다시 실행하는 방식이다. 따라서 두 잠금을 모두 얻기 전에 되돌릴 수 없는 외부 부작용을 일으켜서는 안 된다.",
      en: "A trylock back-off loop discards failed attempts and starts over, so irreversible side effects must never execute before all required locks are held.",
    },
  },
];
