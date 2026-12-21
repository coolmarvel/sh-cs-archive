// 다섯 상태와 여섯 전이 확인 퀴즈 (기존 CASE-013 호환 4문항).
import type { QuizQuestion } from "@/lib/quiz";

export const FIVE_PROCESS_STATES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "실행 중인 프로세스가 디스크 읽기(입출력)를 요청했다. 이 프로세스는 어느 상태로 가나?",
      en: "A running process requests a disk read (I/O). Which state does it move to?",
    },
    choices: [
      { ko: "Ready", en: "Ready" },
      { ko: "Waiting", en: "Waiting" },
      { ko: "Terminated", en: "Terminated" },
      { ko: "New", en: "New" },
    ],
    answer: 1,
    explanation: {
      ko: "입출력이 끝날 때까지 실행을 이어 갈 수 없으므로 Waiting(대기)으로 가고, 그동안 CPU 는 다른 프로세스가 쓴다.",
      en: "It cannot continue until the I/O finishes, so it moves to Waiting and another process uses the CPU meanwhile.",
    },
  },
  {
    prompt: {
      ko: "Waiting 상태 프로세스의 입출력이 끝났다. 바로 다음 상태는?",
      en: "A Waiting process's I/O completes. What is its very next state?",
    },
    choices: [
      { ko: "Running", en: "Running" },
      { ko: "Terminated", en: "Terminated" },
      { ko: "Ready", en: "Ready" },
      { ko: "New", en: "New" },
    ],
    answer: 2,
    explanation: {
      ko: "입출력 완료는 다시 실행할 수 있게 되었다는 뜻일 뿐이다. 먼저 Ready 로 가서 준비 큐에 서고, CPU 를 줄지는 스케줄러가 정한다.",
      en: "I/O completion only means it can run again. It goes to Ready first and joins the ready queue; the scheduler decides when it gets the CPU.",
    },
  },
  {
    prompt: {
      ko: "CPU 코어가 하나인 컴퓨터에서 같은 순간에 Running 상태일 수 있는 프로세스는 최대 몇 개인가?",
      en: "On a computer with a single CPU core, at most how many processes can be Running at the same moment?",
    },
    choices: [
      { ko: "0개", en: "0" },
      { ko: "1개", en: "1" },
      { ko: "2개", en: "2" },
      { ko: "제한 없음", en: "No limit" },
    ],
    answer: 1,
    explanation: {
      ko: "Running 은 지금 CPU 에서 명령을 실행하고 있다는 뜻이다. 코어 하나는 한 번에 한 프로세스만 실행하고, 나머지 실행 가능한 프로세스는 Ready 에서 기다린다.",
      en: "Running means executing instructions on a CPU right now. One core runs one process at a time; the other runnable processes wait in Ready.",
    },
  },
  {
    prompt: {
      ko: "라운드 로빈 스케줄링에서 시간 할당을 다 쓴 프로세스(다른 프로세스가 기다리는 중)는 어떻게 되나?",
      en: "In round-robin scheduling, a process uses up its time slice while another process is waiting. What happens to it?",
    },
    choices: [
      { ko: "Waiting 으로 간다", en: "It moves to Waiting" },
      { ko: "Terminated 로 간다", en: "It moves to Terminated" },
      {
        ko: "Ready 로 가서 준비 큐 맨 뒤에 선다",
        en: "It moves to Ready, at the back of the ready queue",
      },
      { ko: "Running 에 그대로 남는다", en: "It stays Running" },
    ],
    answer: 2,
    explanation: {
      ko: "타이머 인터럽트로 CPU 를 빼앗겼을 뿐 기다릴 사건이 없으므로 Waiting 이 아니라 Ready 다. 준비 큐 맨 뒤에서 다시 차례를 기다린다.",
      en: "A timer interrupt took the CPU away, but it is not waiting for any event, so it goes to Ready (not Waiting) and waits again at the back of the queue.",
    },
  },
];
