// 리눅스 프로세스와 시그널 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const LINUX_SIGNALS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "셸이 sleep 30 을 실행하려고 fork 한 다음, 자식이 exec 로 sleep 을 실행한다. 이때 자식의 PID 는?",
      en: "To run sleep 30, the shell forks, and then the child runs sleep with exec. What happens to the child's PID?",
    },
    choices: [
      { ko: "exec 할 때 새 PID 를 받는다", en: "It gets a new PID at exec" },
      {
        ko: "fork 로 받은 PID 가 exec 뒤에도 그대로다",
        en: "The PID it got from fork stays the same after exec",
      },
      {
        ko: "fork 할 때부터 셸과 같은 PID 를 쓴다",
        en: "It shares the shell's PID from the fork on",
      },
      {
        ko: "exec 가 끝나면 부모와 PID 를 맞바꾼다",
        en: "It swaps PIDs with its parent after exec",
      },
    ],
    answer: 1,
    explanation: {
      ko: "fork 는 새 PID 를 가진 자식을 만들고, exec 는 그 프로세스가 실행하는 프로그램만 바꾼다. execve(2) 는 새 프로세스가 생기지 않으며 PID 를 포함한 많은 속성이 그대로라고 적는다.",
      en: "fork creates a child with a new PID, and exec only replaces the program that process runs. execve(2) says no new process is created and many attributes, including the PID, stay the same.",
    },
  },
  {
    prompt: {
      ko: "ps 의 STAT 열에 Z 가 찍힌 프로세스에 대한 설명으로 맞는 것은?",
      en: "Which statement is true of a process shown with Z in the STAT column of ps?",
    },
    choices: [
      {
        ko: "디스크 입출력을 기다리며 깨울 수 없는 잠에 빠져 있다",
        en: "It is in uninterruptible sleep, waiting for disk IO",
      },
      { ko: "작업 제어 시그널로 멈춰 있다", en: "It is stopped by a job control signal" },
      { ko: "kill -9 를 보내면 바로 사라진다", en: "Sending kill -9 removes it at once" },
      {
        ko: "끝났지만 부모가 아직 wait 로 종료 상태를 읽지 않았다",
        en: "It has ended, but its parent has not yet read its exit status with wait",
      },
    ],
    answer: 3,
    explanation: {
      ko: "Z 는 좀비다. 커널은 부모가 나중에 wait 로 읽을 수 있게 PID, 종료 상태, 자원 사용 정보만 남겨 둔다. 이미 끝난 프로세스라 kill -9 로는 지워지지 않는다. 부모가 wait 를 하거나, 부모가 끝나 init 이나 subreaper 가 넘겨받아 거둬야 사라진다. D 는 깨울 수 없는 잠, T 는 멈춤이다.",
      en: "Z is a zombie. The kernel keeps only its PID, exit status and resource usage so the parent can read them later with wait. It has already ended, so kill -9 does not remove it. It goes away when the parent waits, or when the parent ends and init or a subreaper inherits and reaps it. D is uninterruptible sleep and T is stopped.",
    },
  },
  {
    prompt: {
      ko: "bash 에서 명령을 실행한 뒤 echo $? 의 결과가 137 이다. 무슨 일이 있었나?",
      en: "After a command in bash, echo $? prints 137. What happened?",
    },
    choices: [
      { ko: "SIGKILL(9)로 끝났다", en: "It was ended by SIGKILL (9)" },
      {
        ko: "SIGTERM(15)을 받고 정리한 뒤 스스로 끝났다",
        en: "It got SIGTERM (15), cleaned up and ended on its own",
      },
      { ko: "명령을 찾지 못했다", en: "The command was not found" },
      { ko: "Ctrl+C(SIGINT)로 끝났다", en: "It was ended by Ctrl+C (SIGINT)" },
    ],
    answer: 0,
    explanation: {
      ko: "bash 는 치명적인 시그널 N 으로 끝난 명령의 종료 상태를 128+N 으로 둔다. 137 - 128 = 9 이고 9번은 SIGKILL 이다. kill -l 137 도 KILL 을 알려 준다. Ctrl+C 는 130, SIGTERM 에 그냥 끝나면 143, 명령이 없으면 127 이다. SIGTERM 을 잡아 정리하고 exit 0 을 했다면 0 이다.",
      en: "bash sets the exit status of a command ended by a fatal signal N to 128+N. 137 - 128 = 9, and signal 9 is SIGKILL. kill -l 137 also prints KILL. Ctrl+C gives 130, being ended by SIGTERM gives 143, and a missing command gives 127. A program that caught SIGTERM, cleaned up and called exit 0 gives 0.",
    },
  },
  {
    prompt: {
      ko: "처리기로 잡을 수도, 막을 수도, 무시할 수도 없는 시그널 두 개는?",
      en: "Which two signals cannot be caught, blocked or ignored?",
    },
    choices: [
      { ko: "SIGTERM 과 SIGINT", en: "SIGTERM and SIGINT" },
      { ko: "SIGHUP 과 SIGQUIT", en: "SIGHUP and SIGQUIT" },
      { ko: "SIGKILL 과 SIGSTOP", en: "SIGKILL and SIGSTOP" },
      { ko: "SIGKILL 과 SIGTSTP", en: "SIGKILL and SIGTSTP" },
    ],
    answer: 2,
    explanation: {
      ko: "signal(7) 은 SIGKILL 과 SIGSTOP 을 잡거나 막거나 무시할 수 없다고 적고, sigaction 으로 바꾸려 하면 EINVAL 이 난다. Ctrl+Z 가 보내는 시그널은 SIGTSTP 로, 잡을 수 있는 다른 시그널이다. bash 의 trap ... KILL 은 받아들여지지만 실제 처리기는 걸리지 않는다.",
      en: "signal(7) says SIGKILL and SIGSTOP cannot be caught, blocked or ignored, and trying to change them with sigaction fails with EINVAL. SIGTSTP from Ctrl+Z is a different signal and can be caught. bash accepts trap ... KILL, but no real handler is installed.",
    },
  },
  {
    prompt: {
      ko: "부모 프로세스가 자식보다 먼저 끝났다. 그 자식은 어떻게 되나?",
      en: "A parent process ends before its child. What happens to the child?",
    },
    choices: [
      {
        ko: "init(PID 1)이나 가장 가까운 subreaper 에게 넘어가고, 자식이 끝나면 새 부모가 거둔다",
        en: "It goes to init (PID 1) or the nearest subreaper, and the new parent reaps it when it ends",
      },
      {
        ko: "부모가 끝나는 순간 커널이 함께 끝낸다",
        en: "The kernel ends it together with the parent",
      },
      {
        ko: "PPID 가 0 이 되고 영원히 좀비로 남는다",
        en: "Its PPID becomes 0 and it stays a zombie forever",
      },
      { ko: "자기 자신의 부모가 된다", en: "It becomes its own parent" },
    ],
    answer: 0,
    explanation: {
      ko: "_exit(2) 는 끝난 프로세스의 자식들이 init 이나 가장 가까운 subreaper 에게 넘어간다고 적고, wait(2) 는 init 이 넘겨받은 자식을 자동으로 wait 해 치운다고 적는다. 이 글을 쓴 WSL 에서는 PID 1 이 아니라 Relay 라는 subreaper 가 받았다.",
      en: "_exit(2) says the children of a process that ends go to init or the nearest subreaper, and wait(2) says init automatically waits for the children it inherits. On the WSL used for this lesson, a subreaper called Relay took the orphan, not PID 1.",
    },
  },
  {
    prompt: {
      ko: "자바 서버를 kill -9 로 끄면 Runtime.addShutdownHook 으로 등록한 정리 코드는 어떻게 되나?",
      en: "If you stop a Java server with kill -9, what happens to the cleanup code registered with Runtime.addShutdownHook?",
    },
    choices: [
      { ko: "kill 로 끌 때와 똑같이 돈다", en: "It runs just as it does with plain kill" },
      {
        ko: "JVM 이 SIGKILL 을 잡아 훅을 돌린 뒤 137 로 끝낸다",
        en: "The JVM catches SIGKILL, runs the hooks and exits with 137",
      },
      { ko: "다음에 JVM 을 띄울 때 돈다", en: "It runs the next time the JVM starts" },
      {
        ko: "돌지 않는다. SIGKILL 은 잡을 수 없어 JVM 이 무엇도 실행할 틈이 없다",
        en: "It does not run. SIGKILL cannot be caught, so the JVM gets no chance to run anything",
      },
    ],
    answer: 3,
    explanation: {
      ko: "java 명령 설명서는 JVM 이 SIGHUP, SIGINT, SIGTERM 을 잡아 종료 훅을 시작한다고 적는다. SIGKILL 은 잡을 수 없으므로 JVM 은 바로 끝나고, 자바 17 의 addShutdownHook 문서도 이때는 훅이 돈다는 보장이 없다고 적는다. 그래서 docker stop 과 systemd 는 SIGTERM 을 먼저 보내고 기다린 뒤에야 SIGKILL 을 보낸다.",
      en: "The java command manual says the JVM catches SIGHUP, SIGINT and SIGTERM to start its shutdown hooks. SIGKILL cannot be caught, so the JVM ends at once, and the Java 17 addShutdownHook documentation says there is then no guarantee the hooks run. That is why docker stop and systemd send SIGTERM first and send SIGKILL only after waiting.",
    },
  },
];
