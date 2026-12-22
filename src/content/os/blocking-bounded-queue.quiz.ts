// 막는 유한 큐: 용량, 배압, 종료 확인 퀴즈 (레슨 blocking-bounded-queue).
import type { QuizQuestion } from "@/lib/quiz";

export const BLOCKING_BOUNDED_QUEUE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "요청 스레드가 작업을 막는 유한 큐에 넣을 때, 큐가 가득 차 있으면 최대 200 ms 까지만 기다리고 자리가 나지 않으면 거절하려 한다. 알맞은 대기 방식과 시계는?",
      en: "Request threads put jobs into a blocking bounded queue and want to wait at most 200 ms when full before rejecting the request. Which policy and clock fit best?",
    },
    choices: [
      {
        ko: "무기한 막힘(put)으로 기다린다",
        en: "Block indefinitely with put",
      },
      {
        ko: "시간 제한 대기 + 단조 시계(CLOCK_MONOTONIC), 시간이 지나면 ETIMEDOUT 으로 거절한다",
        en: "Timed wait with CLOCK_MONOTONIC, rejecting the request when ETIMEDOUT is returned",
      },
      {
        ko: "시간 제한 대기 + 벽시계(CLOCK_REALTIME), 벽시계가 뒤로 가도 200 ms 를 넘지 않는다",
        en: "Timed wait with CLOCK_REALTIME, which never exceeds 200 ms even if the system clock steps backward",
      },
      {
        ko: "큐의 용량 제한을 없애 거절이 절대 생기지 않게 한다",
        en: "Remove the capacity limit so rejections never happen",
      },
    ],
    answer: 1,
    explanation: {
      ko: "잠깐 기다리다 거절하려면 시간 제한 대기를 쓰며, 시스템 시각 조정의 영향을 받지 않는 단조 시계(CLOCK_MONOTONIC)를 써야 한다. 용량 제한을 없애면 배압이 사라져 메모리 부족으로 무너질 수 있다.",
      en: "Use a timed wait with CLOCK_MONOTONIC so system wall-clock jumps cannot stretch or cut short the 200 ms limit. Removing the capacity limit hides backpressure and risks running out of memory.",
    },
  },
  {
    prompt: {
      ko: "생산자 하나, 소비자 하나가 막는 유한 큐로 값 500,000 개를 넘기는 실험에서 용량 2 가 용량 1024 보다 70배 넘게 느렸던 주된 까닭은?",
      en: "In the experiment passing 500,000 items with 1 producer and 1 consumer, why was capacity 2 over 70x slower than capacity 1024?",
    },
    choices: [
      {
        ko: "용량이 2 이면 거의 매 항목마다 가득 차거나 비어 양쪽 스레드가 수십만 번 잠들고 깨어나기 때문이다",
        en: "With capacity 2 the queue hits full or empty almost every item, causing hundreds of thousands of sleeps and wakeups",
      },
      {
        ko: "용량이 2 인 원형 배열은 나머지 연산이 훨씬 느리기 때문이다",
        en: "Because modulo arithmetic is much slower on an array of size 2",
      },
      {
        ko: "용량이 1024 이면 뮤텍스를 전혀 잠그지 않기 때문이다",
        en: "Because capacity 1024 skips locking the mutex",
      },
      {
        ko: "용량이 2 이면 조건 변수가 broadcast 만 쓸 수 있기 때문이다",
        en: "Because capacity 2 forces the condition variable to use broadcast",
      },
    ],
    answer: 0,
    explanation: {
      ko: "실험에서 용량 2 는 양쪽 합쳐 약 45만 번의 pthread_cond_wait 가 일어났고, 용량 1024 는 2천 ~ 3천 번으로 줄어 7초에서 100 ms 미만으로 빨라졌다.",
      en: "In the experiment, capacity 2 triggered roughly 450,000 pthread_cond_wait sleeps total, whereas capacity 1024 dropped that to roughly 2,000 to 3,000 sleeps, cutting time from about 7 seconds to under 100 ms.",
    },
  },
  {
    prompt: {
      ko: "소비자 스레드 4개가 빈 유한 큐의 not_empty 에서 잠들어 있을 때, 큐를 닫고 4개 모두 종료시키려 한다. closed = 1 로 바꾼 뒤 불러야 할 함수는?",
      en: "Four consumer threads are sleeping on not_empty of an empty bounded queue. After setting closed = 1 to shut down, which call wakes all four to exit?",
    },
    choices: [
      {
        ko: "signal(not_empty) 한 번만 부른다",
        en: "Call signal(not_empty) once",
      },
      {
        ko: "broadcast(not_empty) 로 잠든 소비자를 모두 깨운다",
        en: "Call broadcast(not_empty) to wake every sleeping consumer",
      },
      {
        ko: "아무것도 부르지 않아도 closed = 1 을 바꾸면 저절로 깨어난다",
        en: "Call nothing; setting closed = 1 wakes sleeping threads automatically",
      },
      {
        ko: "signal(not_full) 을 네 번 부른다",
        en: "Call signal(not_full) four times",
      },
    ],
    answer: 1,
    explanation: {
      ko: "signal(not_empty) 한 번은 소비자 하나만 깨우므로 나머지 셋이 영원히 잠든 채 남는다. closed = 1 로 바꾼 뒤 broadcast(not_empty) 를 불러야 잠든 네 소비자가 모두 깨어나 빈 큐와 닫힘 표시를 보고 깔끔하게 종료한다.",
      en: "A single signal(not_empty) wakes only one consumer, leaving the other three stuck asleep. Setting closed = 1 and calling broadcast(not_empty) wakes all four so each sees the closed empty queue and exits.",
    },
  },
  {
    prompt: {
      ko: "닫기 연산이 없는 막는 유한 큐에 소비자 스레드 4개가 붙어 있다. 독약 항목(poison pill)으로 모든 소비자를 끝내려면 독약 항목을 몇 개 넣어야 하나?",
      en: "Four consumer threads pull from a blocking bounded queue that has no close operation. How many poison items must be enqueued to stop all four consumers?",
    },
    choices: [
      {
        ko: "1개만 넣으면 네 소비자가 모두 같은 항목을 보고 끝난다",
        en: "1, because all four consumers read the same item and exit",
      },
      {
        ko: "소비자 수와 같은 4개를 넣어야 각 소비자가 하나씩 꺼내고 끝난다",
        en: "4, one per consumer, so each consumer removes one and exits",
      },
      {
        ko: "큐의 용량만큼 넣어야 한다",
        en: "As many as the queue capacity",
      },
      {
        ko: "생산자 수만큼 넣어야 한다",
        en: "One per producer",
      },
    ],
    answer: 1,
    explanation: {
      ko: "큐에서 항목 하나는 소비자 하나만 꺼내 가므로, 독약 항목을 1개만 넣으면 소비자 1개만 끝나고 나머지 3개는 빈 큐에서 영원히 기다린다. 소비자 수만큼 4개를 넣어야 모두 끝난다.",
      en: "Each item removed from the queue goes to only one consumer. Putting one poison item stops just one consumer while the other three hang forever; put one per consumer (4 total) so every worker stops.",
    },
  },
];
