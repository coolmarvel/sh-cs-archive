// 자바 ProcessBuilder 가 프로세스를 띄우는 법 확인 퀴즈 (OS-019).
import type { QuizQuestion } from "@/lib/quiz";

export const JAVA_PROCESSBUILDER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: '리눅스의 JDK 21 에서 new ProcessBuilder("uname").start() 를 부르면 자식에게 exec 가 몇 번, 무엇으로 일어나나?',
      en: 'On Linux with JDK 21, how many execs happen in the child for new ProcessBuilder("uname").start(), and into what?',
    },
    choices: [
      { ko: "없다. JVM 이 uname 을 스레드로 돌린다", en: "None; the JVM runs uname as a thread" },
      {
        ko: "한 번. fork 한 자식이 곧장 uname 을 exec",
        en: "One: the forked child execs uname directly",
      },
      { ko: "한 번. posix_spawn 이 uname 을 exec", en: "One: posix_spawn execs uname" },
      {
        ko: "두 번. 먼저 jspawnhelper 가 되고, 도우미가 준비를 마친 뒤 uname 이 된다",
        en: "Two: first it becomes jspawnhelper, then, once the helper has set things up, uname",
      },
    ],
    answer: 3,
    explanation: {
      ko: "기본 방식 POSIX_SPAWN 에서는 posix_spawn 으로 jspawnhelper 를 띄운다. 도우미가 0, 1, 2번과 작업 디렉터리를 맞춘 뒤 PATH 를 찾아 uname 을 exec 한다. PID 는 두 exec 내내 같다.",
      en: "In the default POSIX_SPAWN mode, posix_spawn starts jspawnhelper. The helper sets descriptors 0, 1, 2 and the working directory, then searches PATH and execs uname. The PID stays the same through both execs.",
    },
  },
  {
    prompt: {
      ko: "자바 프로그램이 자식 프로세스의 waitFor() 를 한 번도 부르지 않으면, 끝난 자식이 좀비로 남나?",
      en: "If a Java program never calls waitFor() on a child process, does the finished child stay a zombie?",
    },
    choices: [
      { ko: "남는다. JVM 이 끝날 때까지", en: "Yes, until the JVM exits" },
      {
        ko: "남지 않는다. process reaper 스레드가 waitpid 로 거둔다",
        en: "No; the process reaper thread reaps it with waitpid",
      },
      {
        ko: "남지 않는다. 커널이 자바 프로세스의 자식은 저절로 거둔다",
        en: "No; the kernel reaps children of Java processes on its own",
      },
      {
        ko: "남는다. 가비지 컬렉터가 Process 객체를 치울 때까지",
        en: "Yes, until the garbage collector frees the Process object",
      },
    ],
    answer: 1,
    explanation: {
      ko: "JDK 는 자식마다 데몬 스레드 process reaper 를 붙여 waitpid 로 기다리게 한다. 실험에서도 waitFor 없이 0.8초 뒤 /proc 에서 자식이 사라져 있었다. waitFor 는 reaper 가 적어 둔 값을 기다려 읽는다.",
      en: "The JDK has a daemon process reaper thread wait in waitpid for each child. In the experiment, the child was gone from /proc 0.8 seconds later without any waitFor. waitFor waits for and reads the value the reaper recorded.",
    },
  },
  {
    prompt: {
      ko: "sh -c 'sleep 30 & wait' 로 띄운 Process 에 destroy() 를 부르면?",
      en: "What happens when you call destroy() on a Process started as sh -c 'sleep 30 & wait'?",
    },
    choices: [
      {
        ko: "sh 만 SIGTERM 으로 끝나 종료 값 143, 손자 sleep 은 살아남아 1번이 입양한다",
        en: "Only sh ends, by SIGTERM, with exit value 143; the grandchild sleep survives and PID 1 adopts it",
      },
      {
        ko: "sh 와 sleep 이 모두 끝나고 종료 값은 0",
        en: "Both sh and sleep end, with exit value 0",
      },
      { ko: "sh 가 SIGKILL 로 끝나 종료 값 137", en: "sh ends by SIGKILL with exit value 137" },
      { ko: "아무 일도 없다. destroy 는 표시만 남긴다", en: "Nothing; destroy only leaves a mark" },
    ],
    answer: 0,
    explanation: {
      ko: "destroy 는 그 PID 하나에만 SIGTERM 을 보내고, JDK 는 셸처럼 128 + 15 = 143 을 돌려준다. 손자까지 끝내려면 먼저 descendants() 로 목록을 받아 자손부터 destroy 한다.",
      en: "destroy sends SIGTERM to that one PID, and the JDK reports 128 + 15 = 143, as shells do. To end the grandchild too, first take the list from descendants() and destroy the descendants first.",
    },
  },
];
