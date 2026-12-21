// exec: 프로그램만 갈아 끼운다 확인 퀴즈 (OS-019).
import type { QuizQuestion } from "@/lib/quiz";

export const EXEC_REPLACES_PROGRAM_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PID 200 인 프로세스가 execve 로 /bin/uname 을 실행하는 데 성공했습니다. 그 뒤의 모습으로 맞는 것은?",
      en: "A process with PID 200 successfully runs /bin/uname with execve. What does it look like afterwards?",
    },
    choices: [
      {
        ko: "PID 가 새로 정해지고, 열린 파일은 모두 닫힌다",
        en: "It gets a new PID and every open file is closed",
      },
      {
        ko: "PID 는 200 그대로이고, close-on-exec 를 달지 않은 서술자는 위치까지 그대로 남는다",
        en: "The PID is still 200, and descriptors without close-on-exec stay open, offsets included",
      },
      {
        ko: "부모가 exec 한 프로그램으로 바뀌고 자식은 그대로다",
        en: "The parent becomes the new program and the child is unchanged",
      },
      {
        ko: "옛 프로그램의 변수와 stdio 버퍼가 새 프로그램으로 넘어간다",
        en: "The old program's variables and stdio buffer carry over to the new program",
      },
    ],
    answer: 1,
    explanation: {
      ko: "exec 는 새 프로세스를 만들지 않고 지금 프로세스의 메모리를 새 프로그램으로 덮어쓴다. PID 와 PPID, 열린 파일(close-on-exec 가 아닌 것), 작업 디렉터리는 남고, 변수와 버퍼가 든 메모리는 사라진다.",
      en: "exec creates no new process; it overwrites the current process's memory with the new program. The PID and PPID, open files (those not close-on-exec) and the working directory stay, while memory with its variables and buffers is gone.",
    },
  },
  {
    prompt: {
      ko: "SIGUSR1 에 처리기 함수를 달고, SIGUSR2 는 SIG_IGN 으로 무시해 둔 프로세스가 exec 했습니다. 두 시그널은 어떻게 되나?",
      en: "A process has a handler for SIGUSR1 and ignores SIGUSR2 with SIG_IGN, then calls exec. What happens to the two signals?",
    },
    choices: [
      {
        ko: "둘 다 그대로다",
        en: "Both stay as they were",
      },
      {
        ko: "둘 다 기본 동작으로 돌아간다",
        en: "Both go back to the default action",
      },
      {
        ko: "SIGUSR1 은 무시로 바뀌고 SIGUSR2 는 처리기를 얻는다",
        en: "SIGUSR1 becomes ignored and SIGUSR2 gets a handler",
      },
      {
        ko: "SIGUSR1 은 기본 동작으로 돌아가고, SIGUSR2 는 무시가 그대로 남는다",
        en: "SIGUSR1 goes back to the default action, and SIGUSR2 stays ignored",
      },
    ],
    answer: 3,
    explanation: {
      ko: "처리기 함수는 옛 프로그램의 메모리에 있었으므로 exec 뒤에는 부를 곳이 없어 기본 동작으로 돌아간다. 무시는 함수가 필요 없어 그대로 남는다. 막아 둔 시그널 마스크도 남는다.",
      en: "The handler function lived in the old program's memory, so after exec there is nothing to call and the signal goes back to default. Ignoring needs no function and stays. The blocked signal mask stays too.",
    },
  },
  {
    prompt: {
      ko: "반복문에서 fork 한 자식이 execlp 를 부르고, 그 다음 줄에 _exit 를 두지 않았습니다. 명령을 찾지 못하면 무슨 일이 생기나?",
      en: "Inside a loop, each forked child calls execlp with no _exit on the next line. What happens when the command is not found?",
    },
    choices: [
      {
        ko: "execlp 가 -1 로 돌아오고, 자식이 부모의 코드를 이어 실행해 반복문을 계속 돈다",
        en: "execlp returns -1 and the child carries on with the parent's code, continuing the loop",
      },
      {
        ko: "커널이 자식을 바로 끝내므로 아무 일도 없다",
        en: "The kernel ends the child at once, so nothing happens",
      },
      {
        ko: "execlp 가 돌아오지 않고 영원히 기다린다",
        en: "execlp never returns and waits forever",
      },
      {
        ko: "부모가 대신 그 명령을 실행한다",
        en: "The parent runs the command instead",
      },
    ],
    answer: 0,
    explanation: {
      ko: "exec 의 다음 줄은 실패했을 때만 실행된다. 거기서 끝내지 않으면 자식은 부모와 같은 코드를 이어 돌아 또 fork 한다. 세 번 도는 반복문이면 프로세스가 8개가 된다. 실패 길에는 _exit(127) 을 둔다.",
      en: "The line after exec runs only when exec failed. If the child does not end there, it continues the same code as the parent and forks again; a three-round loop ends with 8 processes. Put _exit(127) on the failure path.",
    },
  },
];
