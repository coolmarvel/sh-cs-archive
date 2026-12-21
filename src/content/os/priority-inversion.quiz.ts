// 우선순위 역전과 우선순위 상속 확인 퀴즈 (OS-018).
import type { QuizQuestion } from "@/lib/quiz";

export const PRIORITY_INVERSION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "CPU 하나에서 우선순위 10 인 L 이 잠금을 쥐고 있고, 30 인 H 가 그 잠금을 기다린다. 이때 잠금과 상관없는 20 인 M 이 준비되었다. 상속이 없는 기본 뮤텍스라면 H 는 언제 잠금을 얻나?",
      en: "On one CPU, L at priority 10 holds a lock and H at 30 waits for it. Then M at 20, which has nothing to do with the lock, becomes ready. With a default mutex and no inheritance, when does H get the lock?",
    },
    choices: [
      {
        ko: "H 는 M 보다 높으니 M 과 상관없이 L 의 임계 구역만 끝나면 얻는다",
        en: "H is higher than M, so it gets the lock as soon as L's critical section ends, regardless of M",
      },
      {
        ko: "운영체제가 L 에게서 잠금을 빼앗아 바로 넘겨준다",
        en: "The OS takes the lock away from L and hands it over at once",
      },
      {
        ko: "M 이 끝나 L 이 다시 돌고, L 이 잠금을 놓은 뒤에 얻는다",
        en: "After M finishes, L runs again and releases the lock",
      },
      {
        ko: "M 과 L 이 한 단위씩 번갈아 돌아 둘의 중간쯤에 얻는다",
        en: "M and L alternate one unit at a time, so somewhere in between",
      },
    ],
    answer: 2,
    explanation: {
      ko: "L 은 M 보다 낮아 M 이 도는 동안 돌지 못한다. 잠금을 놓을 L 이 멈춰 있으니 H 는 M 이 끝날 때까지 기다리게 된다. 장면에서는 H 가 기다린 7 가운데 4 가 M 의 몫이었다. 고정 우선순위에서는 번갈아 돌지 않고, 운영체제가 쥔 잠금을 빼앗지도 않는다.",
      en: "L is lower than M, so it cannot run while M runs. With L, the one that must release the lock, stopped, H waits until M finishes. In the scene, 4 of the 7 that H waited belonged to M. Fixed priorities do not alternate, and the OS does not take a held lock away.",
    },
  },
  {
    prompt: {
      ko: "같은 상황에서 뮤텍스를 PTHREAD_PRIO_INHERIT 로 만들었다. H 가 잠금에 막힌 순간부터 무엇이 바뀌나?",
      en: "In the same situation the mutex is created with PTHREAD_PRIO_INHERIT. What changes from the moment H blocks on the lock?",
    },
    choices: [
      {
        ko: "L 이 H 의 우선순위 30 으로 돌다가, 잠금을 놓으면 10 으로 돌아간다",
        en: "L runs at H's priority of 30 and drops back to 10 when it releases the lock",
      },
      {
        ko: "H 가 L 의 우선순위 10 으로 내려가 L 과 번갈아 돈다",
        en: "H drops to L's priority of 10 and alternates with L",
      },
      {
        ko: "L 이 30 을 받아 L 이 끝날 때까지 30 으로 돈다",
        en: "L gets 30 and keeps it until L itself finishes",
      },
      {
        ko: "M 이 멈추고 다시는 돌지 않는다",
        en: "M stops and never runs again",
      },
    ],
    answer: 0,
    explanation: {
      ko: "상속은 잠금을 쥔 동안에만 기다리는 스레드 가운데 가장 높은 우선순위로 올린다. 잠금을 놓는 순간 원래대로 돌아가고, M 은 H 가 끝난 뒤에 돈다. 장면에서 H 의 잠금 대기는 7 에서 3 으로 줄었다.",
      en: "Inheritance raises the holder to the highest waiting priority only while it holds the lock. The moment it releases the lock it goes back, and M runs after H finishes. In the scene, H's wait for the lock fell from 7 to 3.",
    },
  },
  {
    prompt: {
      ko: "POSIX 뮤텍스 프로토콜 PTHREAD_PRIO_PROTECT 가 PTHREAD_PRIO_INHERIT 와 다른 점은?",
      en: "How does the POSIX mutex protocol PTHREAD_PRIO_PROTECT differ from PTHREAD_PRIO_INHERIT?",
    },
    choices: [
      {
        ko: "잠금을 쥔 스레드의 우선순위를 바꾸지 않는다",
        en: "It never changes the priority of the thread holding the lock",
      },
      {
        ko: "기다리는 스레드를 도착한 차례대로 깨운다",
        en: "It wakes waiting threads in order of arrival",
      },
      {
        ko: "잠금을 쥔 스레드를 기다리는 스레드보다 낮게 내린다",
        en: "It lowers the holder below the waiting threads",
      },
      {
        ko: "기다리는 스레드가 없어도, 잠금을 쥐는 동안 잠금마다 정한 천장까지 올린다",
        en: "It raises the holder to the lock's ceiling while it holds the lock, even with no waiters",
      },
    ],
    answer: 3,
    explanation: {
      ko: "POSIX 의 PROTECT 는 기다리는 스레드가 있든 없든 잠금마다 정한 우선순위 천장으로 돌게 한다. INHERIT 는 높은 스레드가 실제로 기다릴 때만 올린다. 우선순위를 바꾸지 않는 것은 기본값 PTHREAD_PRIO_NONE 이다.",
      en: "POSIX PROTECT runs the holder at the priority ceiling set for the lock whether or not anyone waits. INHERIT raises it only when a higher thread actually waits. Leaving the priority alone is the default, PTHREAD_PRIO_NONE.",
    },
  },
  {
    prompt: {
      ko: "윈도우에서 우선순위 4 인 T1 이 잠금을 쥐고 있고 12 인 T3 이 그 잠금을 기다린다. 우선순위 8 인 T2 도 준비되어 있다. AutoBoost 가 하는 일은?",
      en: "On Windows, T1 at priority 4 holds a lock and T3 at 12 waits for it. T2 at 8 is also ready. What does AutoBoost do?",
    },
    choices: [
      {
        ko: "T3 을 4 로 내려 T1 과 번갈아 돌게 한다",
        en: "It lowers T3 to 4 so it alternates with T1",
      },
      {
        ko: "T1 이 잠금을 놓을 때까지 T1 의 우선순위가 12 아래로 내려가지 않게 받친다",
        en: "It keeps T1 from falling below 12 until T1 releases the lock",
      },
      {
        ko: "T1 의 잠금을 빼앗아 T3 에게 준다",
        en: "It takes the lock from T1 and gives it to T3",
      },
      {
        ko: "T1 을 실시간 우선순위 31 로 영구히 올린다",
        en: "It raises T1 to real-time priority 31 for good",
      },
    ],
    answer: 1,
    explanation: {
      ko: "AutoBoost 는 자원을 쥔 스레드를 따라가며, 기다리는 스레드 가운데 가장 높은 우선순위를 바닥(priority floor)으로 깐다. T1 은 잠금을 놓을 때까지 12 로 돌아 8 인 T2 가 끼어들지 못하고, 놓으면 4 로 돌아간다.",
      en: "AutoBoost tracks the thread holding the resource and lays down the highest waiting priority as a priority floor. T1 runs at 12 until it releases the lock, so T2 at 8 cannot cut in, and it goes back to 4 afterwards.",
    },
  },
];
