// 스레드가 여럿일 때 fork 는 위험하다 확인 퀴즈 (OS-019).
import type { QuizQuestion } from "@/lib/quiz";

export const FORK_IN_THREADED_PROGRAMS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "스레드가 넷인 프로세스에서 한 스레드가 fork 하면, 자식에는 스레드가 몇 개 있나?",
      en: "A process has four threads and one of them calls fork. How many threads does the child have?",
    },
    choices: [
      { ko: "넷, 모두 복사된다", en: "Four; all of them are copied" },
      { ko: "하나, fork 를 부른 스레드만", en: "One: only the thread that called fork" },
      { ko: "하나, 언제나 main 스레드만", en: "One: always the main thread" },
      { ko: "없다, exec 할 때 생긴다", en: "None; threads appear at exec" },
    ],
    answer: 1,
    explanation: {
      ko: "자식은 fork 를 부른 스레드 하나로 시작한다. 그런데 메모리는 통째로 복사되므로, 다른 스레드가 쓰던 자료와 잠금의 상태도 그대로 따라온다.",
      en: "The child starts with one thread, the one that called fork. Memory, though, is copied whole, so the data and lock states the other threads were using come along as they were.",
    },
  },
  {
    prompt: {
      ko: "T2 가 잠금 m 을 쥔 동안 T1 이 fork 했다. 자식의 T1 이 m 을 기다리면 어떻게 되나?",
      en: "T1 forked while T2 held lock m. What happens when T1 in the child waits for m?",
    },
    choices: [
      { ko: "부모의 T2 가 풀면 자식도 얻는다", en: "It gets m once T2 in the parent unlocks it" },
      {
        ko: "커널이 자식의 m 을 저절로 푼다",
        en: "The kernel unlocks the child's m automatically",
      },
      {
        ko: "fork 할 때 잠금은 모두 풀린 채로 복사된다",
        en: "fork copies every lock in the unlocked state",
      },
      {
        ko: "영원히 기다린다. 자식의 m 은 T2 가 쥔 채로 복사됐는데 자식에는 T2 가 없다",
        en: "It waits forever: the child's m was copied as held by T2, and the child has no T2",
      },
    ],
    answer: 3,
    explanation: {
      ko: "부모와 자식의 메모리는 따로라서 부모의 T2 가 푼 것은 자식의 m 과 상관없다. 실험에서도 부모는 잠금을 얻고 자식은 2초 시간 제한에 걸렸다.",
      en: "Parent and child memory are separate, so T2 unlocking in the parent does nothing to the child's m. In the experiment, the parent got the lock and the child hit its 2 second time limit.",
    },
  },
  {
    prompt: {
      ko: "여러 스레드 프로그램에서 open 한 뒤 fcntl 로 FD_CLOEXEC 를 다는 대신 O_CLOEXEC 로 열어야 하는 까닭은?",
      en: "In a multithreaded program, why open with O_CLOEXEC instead of setting FD_CLOEXEC with fcntl after open?",
    },
    choices: [
      {
        ko: "open 과 fcntl 사이에 다른 스레드가 fork 와 exec 를 하면 서술자가 새 프로그램으로 새기 때문",
        en: "If another thread forks and execs between open and fcntl, the descriptor leaks into the new program",
      },
      {
        ko: "fcntl 은 스레드 안에서 부를 수 없기 때문",
        en: "Because fcntl cannot be called from a thread",
      },
      {
        ko: "O_CLOEXEC 가 파일을 더 빨리 읽기 때문",
        en: "Because O_CLOEXEC makes reading the file faster",
      },
      { ko: "FD_CLOEXEC 는 exec 때 무시되기 때문", en: "Because FD_CLOEXEC is ignored at exec" },
    ],
    answer: 0,
    explanation: {
      ko: "O_CLOEXEC 는 서술자가 생기는 순간 표시를 붙이므로 틈이 없다. 틈을 일부러 넓힌 실험에서는 fcntl 로 늦게 단 3번이 ls 에 그대로 보였다.",
      en: "O_CLOEXEC sets the mark the moment the descriptor exists, so there is no gap. In the experiment with the gap widened on purpose, descriptor 3, marked late with fcntl, showed up in ls.",
    },
  },
];
