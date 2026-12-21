// 보이는 것과 끼어들지 못하는 것 확인 퀴즈 (OS-011).
import type { QuizQuestion } from "@/lib/quiz";

export const VISIBILITY_AND_ATOMICITY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "보이기와 원자성의 차이를 바르게 말한 것은?",
      en: "Which statement gets the difference between visibility and atomicity right?",
    },
    choices: [
      {
        ko: "둘은 같은 말이다. 원자적이면 늘 보이고, 보이면 늘 원자적이다",
        en: "They are the same thing: atomic means always visible, and visible means always atomic",
      },
      {
        ko: "보이기는 하드웨어만, 원자성은 컴파일러만 정한다",
        en: "Visibility is decided only by hardware and atomicity only by the compiler",
      },
      {
        ko: "보이기는 남이 쓴 값을 언제 보느냐이고, 원자성은 내 연산 사이에 남이 끼어들 수 있느냐이다",
        en: "Visibility is about when a write by someone else is seen; atomicity is about whether someone can get in between the steps of my operation",
      },
      {
        ko: "원자성은 읽기에만, 보이기는 쓰기에만 있는 성질이다",
        en: "Atomicity applies only to reads and visibility only to writes",
      },
    ],
    answer: 2,
    explanation: {
      ko: "보이기는 쓴 값이 다른 스레드에 언제 어떤 차례로 보이느냐, 원자성은 연산이 한 덩어리로 일어나느냐를 묻는다. 원자적 읽기와 원자적 쓰기는 보이기를 주지만 둘 사이의 끼어들기는 막지 못한다.",
      en: "Visibility asks when and in what order a write shows up in other threads; atomicity asks whether an operation happens as one unit. Atomic loads and stores give visibility but cannot stop someone from getting in between them.",
    },
  },
  {
    prompt: {
      ko: "평범한 전역 변수 stop 을 다른 스레드가 1 로 바꾸기를 기다리는 반복문이 최적화 뒤 멈추지 않았습니다. 기계어에서 무엇이 보였나요?",
      en: "A loop waiting for another thread to set a plain global variable stop to 1 never stopped after optimization. What did the machine code show?",
    },
    choices: [
      {
        ko: "stop 을 반복문 앞에서 한 번만 읽고, 0 이면 같은 자리로 끝없이 뛰었다",
        en: "It read stop once before the loop and, if it was 0, jumped to the same spot forever",
      },
      {
        ko: "stop 을 돌 때마다 읽었지만 CPU 가 늘 0 을 돌려주었다",
        en: "It read stop on every pass, but the CPU always returned 0",
      },
      {
        ko: "stop = 1 을 쓰는 명령이 기계어에서 빠져 있었다",
        en: "The instruction that writes stop = 1 was missing from the machine code",
      },
      {
        ko: "반복문 안에 잠금 명령이 들어가 다른 스레드를 막았다",
        en: "A locked instruction inside the loop blocked the other thread",
      },
    ],
    answer: 0,
    explanation: {
      ko: "실험의 컴파일러는 다른 스레드가 stop 을 바꾸는 일을 생각하지 않고 읽기를 반복문 밖으로 옮겼다. 한 스레드가 쓰는 평범한 변수를 다른 스레드가 동기화 없이 읽으면 데이터 경쟁이라 POSIX 는 동작을 정의하지 않는다. 읽기와 쓰기를 원자적으로 바꾸자 읽기가 반복문 안에 남아 곧 멈췄다.",
      en: "The compiler in the experiment did not account for another thread changing stop and moved the load out of the loop. If one thread writes a plain variable and another reads it without synchronization, that is a data race, so POSIX leaves the behavior undefined. With an atomic load and an atomic store, the load stayed inside the loop and the loop stopped quickly.",
    },
  },
  {
    prompt: {
      ko: "두 스레드가 count 를 원자적 읽기로 읽고 그 값에 1 을 더해 원자적 쓰기로 씁니다. 백만 번씩 하면?",
      en: "Two threads each read count with an atomic load, add 1, and write it back with an atomic store, a million times each. What happens?",
    },
    choices: [
      {
        ko: "읽기와 쓰기가 모두 원자적이니 늘 200 만이다",
        en: "Both the load and the store are atomic, so the total is always 2,000,000",
      },
      {
        ko: "읽기와 쓰기 사이에 남의 쓰기가 끼어들어 증가를 잃을 수 있다",
        en: "The other thread's store can land between the load and the store, so increments can be lost",
      },
      {
        ko: "원자적 쓰기가 남의 쓰기를 기다려 주므로 조금 느려질 뿐 잃지 않는다",
        en: "The atomic store waits for the other thread's store, so it only gets a little slower and loses nothing",
      },
      {
        ko: "두 스레드가 같은 값을 쓰면 CPU 가 오류를 낸다",
        en: "The CPU raises an error when both threads write the same value",
      },
    ],
    answer: 1,
    explanation: {
      ko: "접근 하나하나는 쪼개지지 않지만 읽기와 쓰기는 두 연산이다. 실험에서 두 스레드가 백만 번씩 하자 다섯 번 모두 54 만 번 넘게 잃었다. 원자적 더하기(lock add, lock xadd)처럼 읽고 고치고 쓰기를 한 연산으로 해야 잃지 않는다.",
      en: "Each access is indivisible, but a load and a store are two operations. In the experiment, a million each from two threads lost more than 540,000 increments in every one of five runs. Only a single read-modify-write operation such as an atomic add (lock add, lock xadd) loses nothing.",
    },
  },
  {
    prompt: {
      ko: "한 스레드만 깃발을 쓰고 다른 스레드들은 읽기만 합니다. 깃발 자체에 꼭 필요한 것은?",
      en: "Only one thread writes a flag and the other threads only read it. What does the flag itself need?",
    },
    choices: [
      {
        ko: "읽고 고치고 쓰기를 한 연산으로 하는 원자적 더하기",
        en: "An atomic add that does read-modify-write in one operation",
      },
      {
        ko: "깃발마다 뮤텍스 두 개",
        en: "Two mutexes per flag",
      },
      {
        ko: "아무것도 필요 없다. 평범한 변수면 된다",
        en: "Nothing at all; a plain variable is fine",
      },
      {
        ko: "쓴 값이 읽는 쪽에 보이는 것, 곧 원자적 읽기와 원자적 쓰기",
        en: "That the written value becomes visible to readers, that is, an atomic load and an atomic store",
      },
    ],
    answer: 3,
    explanation: {
      ko: "고치는 스레드가 하나뿐이면 잃을 고침이 없으니 보이기만 있으면 된다. POSIX 가 언제까지 보여야 한다고 정하지는 않지만, 실험에서는 0.13 ms 안에 보였다. 평범한 변수는 데이터 경쟁이라 실험처럼 영영 안 보일 수 있다. 다만 깃발을 본 뒤 다른 데이터도 읽는다면 그 데이터까지 맞추는 동기화가 따로 필요하다.",
      en: "With a single writer there is no update to lose, so visibility is all it needs. POSIX sets no time limit for when the write becomes visible, but in the experiment it was seen within 0.13 ms. A plain variable is a data race and, as in the experiment, the write may never be seen. If readers also read other data after seeing the flag, that data needs synchronization of its own.",
    },
  },
];
