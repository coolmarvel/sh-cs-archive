// 입출력 완료 뒤 왜 Ready 인가 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const WAITING_TO_READY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "입출력이 완료되었는데도 운영체제가 프로세스를 Waiting 에서 곧장 Running 으로 옮기지 않고 Ready 로 보내는 근본 까닭은?",
      en: "Why does the OS move a process to Ready rather than straight to Running when its I/O completes?",
    },
    choices: [
      {
        ko: "입출력 완료는 실행 가능해졌다는 신호일 뿐이며, 지금 CPU 를 누구에게 줄지는 스케줄러가 따로 결정해야 하기 때문이다",
        en: "I/O completion only signals runnability; another process may hold the CPU and only the scheduler decides who runs next",
      },
      {
        ko: "입출력이 끝나면 프로세스 메모리를 디스크로 다시 내보내야 하기 때문이다",
        en: "Because the OS must swap the process back out to disk after I/O completes",
      },
      {
        ko: "Waiting 상태 프로세스는 PCB 를 잃어버려 새로 만들어야 하기 때문이다",
        en: "Because Waiting processes discard their PCB and must recreate it",
      },
      {
        ko: "CPU 코어가 2개 이상일 때만 Waiting -> Running 이 허용되기 때문이다",
        en: "Because Waiting -> Running is allowed only on multi-core CPUs",
      },
    ],
    answer: 0,
    explanation: {
      ko: "입출력이 끝난 순간 CPU 는 다른 프로세스가 쓰고 있을 수 있고, 우선순위가 더 높은 다른 준비 프로세스가 줄 서 있을 수도 있다. 따라서 실행 가능 표시(Ready)와 CPU 배정(디스패치)을 분리한다.",
      en: "Another process may occupy the CPU or hold higher priority in the ready queue. Separating wakeup (Waiting -> Ready) from CPU dispatch (Ready -> Running) keeps scheduling centralized.",
    },
  },
  {
    prompt: {
      ko: "다른 준비 프로세스가 아무것도 없어 CPU 가 완전히 비어 있는 순간 P1 의 입출력이 끝났다. 상태 모델에서 P1 이 거치는 경로는?",
      en: "No other process is ready and the CPU is completely idle when P1's I/O finishes. What path does P1 follow in the state model?",
    },
    choices: [
      {
        ko: "CPU 가 비어 있으므로 Ready 를 건너뛰고 Waiting -> Running 으로 간다",
        en: "It skips Ready and moves Waiting -> Running directly because the CPU is idle",
      },
      {
        ko: "Ready 를 먼저 거친 뒤 스케줄러가 곧바로 디스패치해 Waiting -> Ready -> Running 순으로 간다",
        en: "It still moves Waiting -> Ready -> Running, with near-zero time spent in Ready before immediate dispatch",
      },
      {
        ko: "New 상태로 돌아가 다시 승인을 받는다",
        en: "It returns to New for re-admission",
      },
      {
        ko: "다른 프로세스가 들어올 때까지 Waiting 에 머문다",
        en: "It stays in Waiting until another process arrives",
      },
    ],
    answer: 1,
    explanation: {
      ko: "CPU 가 비어 있으면 Ready 에 머무는 시간이 거의 0 에 가까울 뿐, 상태 모델의 전이 규칙 자체는 변하지 않는다. 언제나 Waiting -> Ready 뒤 디스패치로 Running 이 된다.",
      en: "On an idle CPU the dwell time in Ready can be practically zero, but the state transition itself is unchanged: Waiting -> Ready followed by Ready -> Running.",
    },
  },
  {
    prompt: {
      ko: "프로세스 상태도에서 Ready 에서 Waiting 으로 바로 가는 화살표가 없는 까닭은?",
      en: "Why is there no direct transition arrow from Ready to Waiting?",
    },
    choices: [
      {
        ko: "Ready 상태는 CPU 를 받지 못해 명령을 실행하고 있지 않으므로 스스로 입출력이나 사건 대기를 요청할 수 없기 때문이다",
        en: "A Ready process is not executing instructions on a CPU, so it cannot issue an I/O or wait request",
      },
      {
        ko: "Ready 상태 프로세스는 입출력을 영원히 할 수 없기 때문이다",
        en: "Because Ready processes are prohibited from ever performing I/O",
      },
      {
        ko: "Ready 와 Waiting 은 사실 같은 상태이기 때문이다",
        en: "Because Ready and Waiting are identical states",
      },
      {
        ko: "타이머 인터럽트가 Ready 를 Terminated 로만 보내기 때문이다",
        en: "Because timer interrupts move Ready processes directly to Terminated",
      },
    ],
    answer: 0,
    explanation: {
      ko: "디스크 읽기나 소켓 대기 같은 요청은 시스템 호출 명령을 실행해야 일어난다. 명령을 실행하는 것은 Running 상태 프로세스뿐이므로 Waiting 으로 들어가는 길은 Running -> Waiting 하나뿐이다.",
      en: "Requesting I/O or waiting for an event requires executing a system call instruction, which only a Running process can do.",
    },
  },
];
