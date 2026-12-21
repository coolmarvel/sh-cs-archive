// 경쟁 상태와 임계 구역 확인 퀴즈 (OS-011).
import type { QuizQuestion } from "@/lib/quiz";

export const RACE_CONDITION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "한 프로세스의 두 스레드 사이에서 함께 쓰지 않고 스레드마다 따로 가진 것은?",
      en: "Between two threads of one process, which of these is not shared but kept separately by each thread?",
    },
    choices: [
      { ko: "전역 변수", en: "Global variables" },
      { ko: "힙에 만든 데이터", en: "Data made on the heap" },
      { ko: "지역 변수가 든 스택", en: "The stack that holds local variables" },
      { ko: "열린 파일 기술자", en: "Open file descriptors" },
    ],
    answer: 2,
    explanation: {
      ko: "스레드들은 주소 공간을 함께 써서 코드, 전역 변수, 힙이 하나다. 열린 파일 기술자도 프로세스 전체의 속성이다. 스택과 레지스터는 스레드마다 따로라서, 같은 이름의 지역 변수도 스레드마다 다른 칸이다.",
      en: "Threads share the address space, so there is one copy of the code, the globals and the heap, and open file descriptors are process-wide too. Each thread has its own stack and registers, so a local variable with the same name is a different slot in each thread.",
    },
  },
  {
    prompt: {
      ko: "count 는 1 이다. T1 은 count 를 두 배로, T2 는 1 을 더한다. 두 스레드가 각자의 읽기와 쓰기를 같은 잠금으로 감싸 한 줄을 통째로 실행한다면 끝의 count 는?",
      en: "count is 1. T1 doubles count and T2 adds 1. If each thread wraps its read and write in the same lock so its line runs as a whole, what is count at the end?",
    },
    choices: [
      { ko: "늘 3", en: "Always 3" },
      { ko: "3 또는 4", en: "3 or 4" },
      { ko: "2, 3, 4 가운데 하나", en: "One of 2, 3 and 4" },
      { ko: "늘 4", en: "Always 4" },
    ],
    answer: 1,
    explanation: {
      ko: "잠금 덕분에 둘 다 1 을 읽고 서로 덮어쓰는 결과 2 는 사라진다. 하지만 T1 이 먼저면 3, T2 가 먼저면 4 로, 결과는 여전히 차례에 달려 있다. 데이터 경쟁은 없어도 경쟁 상태는 남는다.",
      en: "The lock removes the result 2, where both read 1 and one overwrites the other. But T1 first gives 3 and T2 first gives 4, so the result still depends on the order. There is no data race, yet the race condition remains.",
    },
  },
  {
    prompt: {
      ko: "OSTEP 이 말하는 임계 구역은 무엇인가?",
      en: "What is a critical section in OSTEP's sense?",
    },
    choices: [
      {
        ko: "함께 쓰는 자원을 만지며, 둘 이상의 스레드가 동시에 실행해서는 안 되는 코드 조각",
        en: "A piece of code that accesses a shared resource and must not be executed by more than one thread at the same time",
      },
      { ko: "커널 모드에서만 실행되는 코드", en: "Code that runs only in kernel mode" },
      { ko: "프로그램에서 가장 오래 걸리는 코드", en: "The code that takes longest in a program" },
      {
        ko: "한 스레드만 부르는 함수",
        en: "A function that only one thread ever calls",
      },
    ],
    answer: 0,
    explanation: {
      ko: "임계 구역은 함께 쓰는 변수나 자원을 만지는 코드 조각이고, 한 번에 한 스레드만 실행해야 한다. 그 성질을 주는 것이 상호 배제다. 커널 모드인지, 오래 걸리는지와는 상관이 없다.",
      en: "A critical section is code that touches a shared variable or resource, and only one thread at a time may run it. Mutual exclusion is the property that guarantees this. Kernel mode and running time have nothing to do with it.",
    },
  },
  {
    prompt: {
      ko: "POSIX.1-2024 의 정의로 데이터 경쟁인 것은?",
      en: "Which of these is a data race by the POSIX.1-2024 definition?",
    },
    choices: [
      {
        ko: "두 스레드가 잠금 없이 같은 변수를 읽기만 한다",
        en: "Two threads only read the same variable without a lock",
      },
      {
        ko: "두 스레드가 같은 뮤텍스를 잡은 채 같은 변수를 바꾼다",
        en: "Two threads change the same variable while holding the same mutex",
      },
      {
        ko: "두 스레드가 서로 다른 변수를 동기화 없이 바꾼다",
        en: "Two threads change different variables without synchronization",
      },
      {
        ko: "한 스레드가 변수를 바꾸는 동안 다른 스레드가 동기화 없이 같은 변수를 읽는다",
        en: "One thread changes a variable while another reads the same variable without synchronization",
      },
    ],
    answer: 3,
    explanation: {
      ko: "한쪽이 메모리 자리를 바꾸고 다른 쪽이 같은 자리를 읽거나 바꾸면 충돌이고, 두 동작 가운데 적어도 하나가 원자적이지 않고 앞뒤가 정해지지 않은 충돌이 데이터 경쟁이다. 읽기만 하는 것은 충돌이 아니고, 서로 다른 변수는 같은 자리가 아니며, 같은 뮤텍스는 앞뒤를 정해 준다.",
      en: "Two actions conflict when one modifies a memory location and the other reads or modifies the same location; a conflict in which at least one of the two actions is not atomic and neither happens before the other is a data race. Reads alone do not conflict, different variables are different locations, and a shared mutex orders the actions.",
    },
  },
];
