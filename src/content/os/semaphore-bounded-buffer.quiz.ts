// 세마포어로 만든 유한 버퍼 확인 퀴즈 (레슨 semaphore-bounded-buffer).
import type { QuizQuestion } from "@/lib/quiz";

export const SEMAPHORE_BOUNDED_BUFFER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "용량이 5 인 유한 버퍼를 세마포어 empty, full, mutex 셋으로 만든다. 알맞은 초깃값 짝은?",
      en: "A bounded buffer of capacity 5 is built with three semaphores: empty, full and mutex. Which initial values are right?",
    },
    choices: [
      {
        ko: "empty = 0, full = 5, mutex = 1",
        en: "empty = 0, full = 5, mutex = 1",
      },
      {
        ko: "empty = 5, full = 0, mutex = 1",
        en: "empty = 5, full = 0, mutex = 1",
      },
      {
        ko: "empty = 5, full = 5, mutex = 1",
        en: "empty = 5, full = 5, mutex = 1",
      },
      {
        ko: "empty = 5, full = 0, mutex = 0",
        en: "empty = 5, full = 0, mutex = 0",
      },
    ],
    answer: 1,
    explanation: {
      ko: "처음에 버퍼는 비어 있으므로 빈 칸 수 empty 는 5, 찬 칸 수 full 은 0 으로 시작한다. 버퍼를 고칠 때 한 스레드가 바로 들어갈 수 있도록 mutex 는 1 로 둔다. mutex 를 0 으로 두면 아무도 들어가지 못한다.",
      en: "An initially empty capacity-5 buffer has 5 free slots (empty = 5) and 0 filled slots (full = 0). mutex starts at 1 so one thread can modify the buffer immediately; starting mutex at 0 would block everyone.",
    },
  },
  {
    prompt: {
      ko: "세마포어 유한 버퍼에서 put 과 take 전체를 sem_wait(mutex) 와 sem_post(mutex) 로 감쌌다. 빈 버퍼에서 소비자가 먼저 실행되면 어떻게 되나?",
      en: "All of put and take is wrapped inside sem_wait(mutex) and sem_post(mutex). What happens when a consumer runs first on an empty buffer?",
    },
    choices: [
      {
        ko: "소비자가 mutex 를 쥔 채 full 에서 잠들고, 생산자는 mutex 를 기다리며 잠들어 교착 상태가 된다",
        en: "The consumer sleeps on full while holding mutex, and the producer sleeps waiting for mutex, causing deadlock",
      },
      {
        ko: "sem_wait(full) 이 자동으로 mutex 를 놓아 주므로 정상 동작한다",
        en: "sem_wait(full) automatically releases mutex, so it works normally",
      },
      {
        ko: "생산자가 먼저 값을 넣고 나면 소비자가 깨어난다",
        en: "The producer inserts a value first and wakes the consumer",
      },
      {
        ko: "소비자가 먼저 돌 때만 멈추고, 생산자가 먼저 돌면 절대 멈추지 않는다",
        en: "It stalls only when the consumer runs first, never when the producer runs first",
      },
    ],
    answer: 0,
    explanation: {
      ko: "OSTEP 그림 31.11 의 교착 상태다. sem_wait 는 다른 잠금을 놓아 주지 않으므로 소비자가 mutex 를 쥔 채 full 에서 잠든다. 생산자가 먼저 돌아도 버퍼를 채운 뒤 mutex 를 쥔 채 empty 에서 잠들어 마찬가지로 멈춘다.",
      en: "This is the deadlock of OSTEP Figure 31.11. sem_wait does not release other locks, so the consumer sleeps on full holding mutex. Starting the producer first also deadlocks once the buffer fills and the producer sleeps on empty holding mutex.",
    },
  },
  {
    prompt: {
      ko: "바른 순서로 짠 세마포어 유한 버퍼(용량 N)에서 mutex 는 어느 줄을 감싸야 하나?",
      en: "In the correct semaphore bounded buffer of capacity N, which lines should mutex surround?",
    },
    choices: [
      {
        ko: "sem_wait(empty) 와 sem_wait(full) 바깥쪽 전체",
        en: "Everything outside sem_wait(empty) and sem_wait(full)",
      },
      {
        ko: "버퍼 배열에 값을 쓰고 읽으며 인덱스를 갱신하는 임계 구역만",
        en: "Only the critical section that reads or writes the buffer array and updates its index",
      },
      {
        ko: "생산자 쪽에만 두고 소비자 쪽에는 두지 않는다",
        en: "Only the producer side, not the consumer side",
      },
      {
        ko: "sem_wait(empty) 가 이미 원자적이므로 mutex 는 필요 없다",
        en: "No mutex is needed because sem_wait(empty) is already atomic",
      },
    ],
    answer: 1,
    explanation: {
      ko: "잠들 수 있는 sem_wait(empty) 와 sem_wait(full) 은 mutex 밖에 두고, 실제 공유 버퍼와 인덱스(in, out)를 고치는 짧은 줄만 mutex 로 감싼다. 생산자나 소비자가 여러 개면 동시에 같은 칸에 쓸 수 있으므로 mutex 가 꼭 필요하다.",
      en: "Keep the blocking sem_wait(empty) and sem_wait(full) calls outside mutex, and guard only the short lines that touch the shared buffer and indices. Without mutex, multiple producers or consumers would race on the buffer indices.",
    },
  },
  {
    prompt: {
      ko: "용량이 2 인 바른 세마포어 유한 버퍼에서 소비자 C 가 sem_wait(full) 을 통과했지만 아직 sem_post(empty) 를 부르지 않은 순간, empty 가 0 이고 full 이 1 이라면 이 상태는 정상인가?",
      en: "In a correct capacity-2 semaphore buffer, consumer C has passed sem_wait(full) but has not called sem_post(empty) yet. At that instant empty is 0 and full is 1. Is this valid?",
    },
    choices: [
      {
        ko: "잘못이다. empty + full 은 어느 순간에도 반드시 2 여야 한다",
        en: "Invalid: empty + full must equal 2 at every instant",
      },
      {
        ko: "정상이다. C 가 꺼내는 중인 1 칸을 더하면 empty(0) + full(1) + 진행 중(1) = 2 가 맞다",
        en: "Valid: adding the 1 slot C is currently removing gives empty(0) + full(1) + in-flight(1) = 2",
      },
      {
        ko: "잘못이다. full 이 1 인 동안 empty 가 0 일 수는 없다",
        en: "Invalid: empty cannot be 0 while full is 1",
      },
      {
        ko: "교착 상태에 빠졌다는 뜻이다",
        en: "It means the buffer has deadlocked",
      },
    ],
    answer: 1,
    explanation: {
      ko: "생산자나 소비자가 wait 를 통과해 post 를 부르기 전까지는 그 칸 하나가 진행 중 상태에 놓인다. 따라서 불변식은 empty + full + 진행 중인 칸 = 용량 N 이며, 0 + 1 + 1 = 2 로 완전히 정상이다.",
      en: "Between passing wait and calling post, one slot is in flight. The invariant is empty + full + in-flight = N, so 0 + 1 + 1 = 2 is completely normal.",
    },
  },
];
