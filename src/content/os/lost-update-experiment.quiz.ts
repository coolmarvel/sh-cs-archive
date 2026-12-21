// 두 스레드가 백만 번씩: 얼마나 잃나 확인 퀴즈 (OS-011).
import type { QuizQuestion } from "@/lib/quiz";

export const LOST_UPDATE_EXPERIMENT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "CPU 하나에서 두 스레드가 읽기, 더하기, 쓰기를 세 명령으로 나눠 count 를 늘린다. 증가를 잃으려면 무슨 일이 있어야 하나?",
      en: "On one CPU, two threads increment count with three separate instructions: read, add, write. What has to happen for an increment to be lost?",
    },
    choices: [
      {
        ko: "두 스레드가 같은 순간에 count 를 읽어야 한다",
        en: "Both threads must read count at the same instant",
      },
      {
        ko: "한 스레드가 읽기와 쓰기 사이에서 밀려나고, 그사이 다른 스레드가 count 를 바꿔야 한다",
        en: "One thread must be switched out between its read and its write while the other thread changes count",
      },
      {
        ko: "한 스레드가 쓰기를 마친 직후에 밀려나야 한다",
        en: "One thread must be switched out right after finishing its write",
      },
      {
        ko: "CPU 하나에서는 증가를 잃을 수 없다",
        en: "Increments cannot be lost on one CPU",
      },
    ],
    answer: 1,
    explanation: {
      ko: "CPU 하나에서는 한 번에 한 스레드만 돌아 같은 순간에 읽을 수 없다. 읽고 쥔 값을 쓰기 전에 밀려나고, 그동안 다른 스레드가 더한 것을 돌아와서 옛 값으로 덮을 때 잃는다. 쓰기를 마친 뒤 밀려나면 잃지 않는다.",
      en: "On one CPU only one thread runs at a time, so they cannot read at the same instant. The loss happens when a thread is switched out before storing the value it read, and on return overwrites what the other thread added meanwhile. A switch after the store loses nothing.",
    },
  },
  {
    prompt: {
      ko: "실험에서 CPU 넷일 때는 두 스레드 모두 한 번도 밀려나지 않은 판에서도 수십만을 잃었다. CPU 하나에서 틀린 판은 모두 밀려남이 있던 판이었다. 이 차이를 가장 잘 설명하는 것은?",
      en: "In the experiment on four CPUs, runs where neither thread was ever switched out still lost hundreds of thousands, while every wrong run on one CPU had a switch. What best explains the difference?",
    },
    choices: [
      {
        ko: "CPU 넷에서는 컴파일러가 세 명령 대신 다른 명령을 낸다",
        en: "On four CPUs the compiler emits different instructions instead of the three",
      },
      {
        ko: "CPU 넷에서는 시간 조각이 짧아 더 자주 밀려난다",
        en: "On four CPUs the time slice is shorter, so threads are switched out more often",
      },
      {
        ko: "두 스레드가 서로 다른 CPU 에서 같은 때에 돌 수 있어, 읽기와 쓰기가 겹칠 때마다 잃을 수 있다",
        en: "The threads can run at the same time on different CPUs, and every overlap of reads and writes can lose an increment",
      },
      {
        ko: "CPU 가 많으면 더하기가 저절로 원자적이 된다",
        en: "With more CPUs an increment becomes atomic by itself",
      },
    ],
    answer: 2,
    explanation: {
      ko: "CPU 하나에서는 한 번에 한 스레드만 도니 읽기와 쓰기 사이에 밀려나야만 잃는다. CPU 넷에서는 두 스레드가 다른 CPU 에서 동시에 돌 수 있어, 밀려나지 않아도 읽기와 쓰기가 겹치는 순간마다 잃을 수 있다. 같은 프로그램이니 명령도 같다.",
      en: "On one CPU only one thread runs at a time, so a loss needs a switch between a read and its write. On four CPUs the threads can run at the same time on different CPUs, so every overlap of a read and a write can lose an increment with no switch at all. It is the same program, so the instructions are the same.",
    },
  },
  {
    prompt: {
      ko: "어떤 프로그램을 스무 번 돌려 스무 번 모두 2,000,000 이 나왔다. 무엇을 말할 수 있나?",
      en: "A program ran twenty times and gave 2,000,000 every time. What can you conclude?",
    },
    choices: [
      {
        ko: "그 스무 판에서는 잃는 차례가 나오지 않았다는 것뿐이다",
        en: "Only that no losing order happened in those twenty runs",
      },
      { ko: "경쟁 상태가 없다", en: "It has no race condition" },
      {
        ko: "CPU 를 늘려도 늘 맞는다",
        en: "It will stay correct on more CPUs",
      },
      {
        ko: "한 번 더 돌려도 반드시 맞는다",
        en: "One more run is guaranteed to be correct",
      },
    ],
    answer: 0,
    explanation: {
      ko: "실험에서 CPU 넷의 한 명령 방법은 한 묶음에서 스무 판 모두 맞았지만 다른 묶음에서는 다섯 판 모두 틀렸다. 맞은 판의 수가 아니라 읽기와 쓰기 사이에 끼어들 틈이 있는지를 따져야 한다.",
      en: "In the experiment, the one-instruction method on four CPUs was right in all twenty runs of one batch but wrong in all five runs of another. What matters is not the number of correct runs but whether there is a gap between the read and the write.",
    },
  },
  {
    prompt: {
      ko: "CPU 가 여럿이어도 증가를 잃지 않는 방법끼리 묶은 것은?",
      en: "Which group lists only methods that lose no increments even with several CPUs?",
    },
    choices: [
      {
        ko: "세 명령, 한 명령, 뮤텍스",
        en: "Three instructions, one instruction, mutex",
      },
      {
        ko: "한 명령, lock 한 명령, lock xadd",
        en: "One instruction, locked instruction, lock xadd",
      },
      {
        ko: "세 명령, lock xadd, 뮤텍스",
        en: "Three instructions, lock xadd, mutex",
      },
      {
        ko: "lock 한 명령, lock xadd, 뮤텍스",
        en: "Locked instruction, lock xadd, mutex",
      },
    ],
    answer: 3,
    explanation: {
      ko: "lock 이 붙은 두 명령은 더하기를 원자적으로 만들고, 뮤텍스는 세 명령 전체를 한 번에 한 스레드만 실행하게 한다. lock 없는 한 명령은 CPU 하나에서는 맞았지만 CPU 넷에서는 틀렸다. 실험에서도 이 세 방법은 모든 판이 2,000,000 이었고, 대신 몇 배 더 걸렸다.",
      en: "The two instructions with lock make the add atomic, and the mutex lets only one thread at a time run all three instructions. The single instruction without lock was right on one CPU but wrong on four. In the experiment these three methods gave 2,000,000 in every run, at the price of taking several times longer.",
    },
  },
];
