import type { QuizQuestion } from "@/lib/quiz";

export const FOUR_DEADLOCK_CONDITIONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "교착 상태의 네 조건 가운데 세 가지만 성립하고 한 가지가 성립하지 않으면 어떻게 되나?",
      en: "If three of the four deadlock conditions hold and one does not, what happens?",
    },
    choices: [
      {
        ko: "교착 상태가 생기지 않는다. 네 조건은 모두 동시에 맞아야 한다",
        en: "Deadlock cannot occur because all four conditions must hold together",
      },
      {
        ko: "교착 상태가 느리게 생긴다",
        en: "Deadlock still occurs, just more slowly",
      },
      {
        ko: "상호 배제만 빠져야 교착이 사라지고 나머지 셋 중 하나는 빠져도 교착이 생긴다",
        en: "Deadlock disappears only when mutual exclusion is missing",
      },
      {
        ko: "스레드가 3개 이상이면 조건 하나가 빠져도 교착이 생긴다",
        en: "With three or more threads, deadlock occurs even if one condition is missing",
      },
    ],
    answer: 0,
    explanation: {
      ko: "상호 배제, 점유와 대기, 비선점, 순환 대기는 교착 상태의 네 필요조건이다. 넷 중 단 하나만 깨뜨려도 교착 상태는 성립할 수 없다.",
      en: "Mutual exclusion, hold and wait, no preemption, and circular wait are all necessary conditions. Breaking any single one makes deadlock impossible.",
    },
  },
  {
    prompt: {
      ko: "모든 계좌 이체를 전역 굵은 잠금 G 하나로 감싸 교착을 없앴다. 깨뜨린 조건과 그 대가로 옳은 것은?",
      en: "You eliminate deadlock by guarding every account transfer with one global coarse lock G. Which condition is broken, and at what cost?",
    },
    choices: [
      {
        ko: "상호 배제를 깼고, 데이터 정합성이 떨어진다",
        en: "Breaks mutual exclusion, at the cost of data consistency",
      },
      {
        ko: "점유와 대기를 깼고, 서로 무관한 계좌 쌍의 이체까지 한 줄로 서 동시성이 떨어진다",
        en: "Breaks hold and wait, at the cost of serializing transfers on unrelated account pairs",
      },
      {
        ko: "비선점을 깼고, 실패한 이체를 매번 되돌려야 한다",
        en: "Breaks no preemption, requiring failed transfers to be rolled back",
      },
      {
        ko: "순환 대기를 깼고, 동시성 손실이 전혀 없다",
        en: "Breaks circular wait with zero concurrency loss",
      },
    ],
    answer: 1,
    explanation: {
      ko: "전역 잠금 하나만 잡으므로 잠금을 쥔 채 다른 잠금을 기다리는 점유와 대기가 사라진다. 대신 겹치지 않는 세 쌍의 이체도 G 앞에서 직렬화되어 실험에서 약 5.2배 느려졌다.",
      en: "Holding a single global lock removes hold and wait because no thread waits for a second lock while holding one. The price is serializing disjoint pairs, which ran about 5.2x slower in the lab.",
    },
  },
  {
    prompt: {
      ko: "잠금 없이 하드웨어 CAS 명령으로 공유 카운터를 갱신하면 교착 상태의 어느 조건이 깨지나?",
      en: "Updating a shared counter with a lock-free hardware CAS instruction breaks which deadlock condition?",
    },
    choices: [
      { ko: "상호 배제", en: "Mutual exclusion" },
      { ko: "비선점", en: "No preemption" },
      { ko: "점유와 대기", en: "Hold and wait" },
      { ko: "순환 대기", en: "Circular wait" },
    ],
    answer: 0,
    explanation: {
      ko: "잠금을 독점하지 않고 원자적 비교-교환으로 직접 갱신하므로 상호 배제 조건이 사라진다. 다만 여러 객체에 걸친 불변식은 단일 워드 CAS 한 번으로 지키기 어렵다.",
      en: "No thread claims exclusive ownership of a lock, so mutual exclusion is removed. Single-word CAS, however, does not easily protect multi-object invariants.",
    },
  },
  {
    prompt: {
      ko: "필요한 잠금을 얻는 구간 전체를 예방 잠금 하나로 감싸 한꺼번에 잠그는 방법의 실무적 어려움이 아닌 것은?",
      en: "Which of the following is NOT a practical drawback of acquiring all needed locks at once under a global prevention lock?",
    },
    choices: [
      {
        ko: "호출 전에 어떤 잠금이 필요할지 미리 알아야 해 캡슐화와 충돌한다",
        en: "Callers must know every required lock ahead of time, clashing with encapsulation",
      },
      {
        ko: "나중에 쓸 잠금까지 일찍 잡아 두어 동시성이 줄어든다",
        en: "Locks are acquired earlier than needed, reducing concurrency",
      },
      {
        ko: "전역 예방 잠금 자체가 병목이 될 수 있다",
        en: "The global prevention lock itself becomes a bottleneck",
      },
      {
        ko: "여전히 두 스레드가 반대 순서로 잠가 교착 상태가 생긴다",
        en: "Two threads can still lock in opposite order and deadlock anyway",
      },
    ],
    answer: 3,
    explanation: {
      ko: "잠금 획득 구간 전체를 예방 잠금 하나로 직렬화하면 한 번에 한 스레드만 여러 잠금을 잡으므로 교착 상태 자체는 예방된다. 문제는 예방 효과가 아니라 캡슐화 파괴와 동시성 저하다.",
      en: "Serializing the lock-acquisition block under one prevention lock genuinely prevents deadlock. Its real drawbacks are breaking encapsulation and lowering concurrency.",
    },
  },
];
