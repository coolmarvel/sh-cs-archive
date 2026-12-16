// fork, exec, wait 퀴즈 (OS-019)
import type { QuizQuestion } from "@/lib/quiz";

export const FORK_EXEC_WAIT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PID 100 이 fork 를 불러 PID 200 이 생겼습니다. 두 프로세스가 받는 반환값은?",
      en: "PID 100 calls fork and PID 200 is made. What does each process get as the return value?",
    },
    choices: [
      { ko: "둘 다 200", en: "Both get 200" },
      { ko: "100 은 0, 200 은 100", en: "100 gets 0, 200 gets 100" },
      { ko: "100 은 200, 200 은 0", en: "100 gets 200, 200 gets 0" },
      {
        ko: "100 만 200 을 받고, 200 은 main 처음부터 시작한다",
        en: "Only 100 gets 200, and 200 starts from the top of main",
      },
    ],
    answer: 2,
    explanation: {
      ko: "fork 는 한 번 부르면 두 번 돌아옵니다. 부모는 자식의 PID, 자식은 0 을 받습니다. 자식은 처음부터 다시 시작하지 않고 fork 다음 줄부터 이어 갑니다.",
      en: "fork is called once and returns twice. The parent gets the child's PID and the child gets 0. The child does not start over: it goes on from the line after fork.",
    },
  },
  {
    prompt: {
      ko: 'printf("x\\n") 다음에 fork() 를 두 줄 이어 부르고 끝나는 프로그램을 ./a.out > log 로 실행했습니다. log 에는 x 가 몇 줄 있을까요?',
      en: 'A program calls printf("x\\n"), then fork() on two lines in a row, then ends. You run it as ./a.out > log. How many lines of x are in log?',
    },
    choices: [
      { ko: "4줄", en: "4 lines" },
      { ko: "3줄", en: "3 lines" },
      { ko: "2줄", en: "2 lines" },
      { ko: "1줄", en: "1 line" },
    ],
    answer: 0,
    explanation: {
      ko: "출력이 파일이면 x 는 stdio 버퍼에 남아 있다가 fork 때 함께 복사됩니다. fork 두 번으로 프로세스가 넷이 되고, 넷이 끝나며 저마다 버퍼를 비웁니다. 터미널이라면 줄마다 비우므로 한 줄입니다.",
      en: "When output goes to a file, x is still in the stdio buffer and is copied by fork. Two forks make four processes, and each empties its buffer as it ends. On a terminal every line goes out at once, so there would be one.",
    },
  },
  {
    prompt: {
      ko: "exec 가 성공한 뒤에도 그대로 남는 것은?",
      en: "What is still there after a successful exec?",
    },
    choices: [
      { ko: "SIGTERM 에 달아 둔 처리기 함수", en: "A handler function set for SIGTERM" },
      { ko: "다른 스레드들", en: "The other threads" },
      { ko: "O_CLOEXEC 로 연 파일", en: "A file opened with O_CLOEXEC" },
      {
        ko: "PID 와, 표시 없이 연 파일 서술자",
        en: "The PID, and descriptors opened without that flag",
      },
    ],
    answer: 3,
    explanation: {
      ko: "exec 는 같은 프로세스의 메모리를 새 프로그램으로 덮어씁니다. 옛 메모리에 있던 처리기와 다른 스레드는 사라지고, O_CLOEXEC 로 연 파일은 닫힙니다. 셸의 리다이렉션이 되는 것은 나머지 서술자가 남기 때문입니다.",
      en: "exec overwrites the memory of the same process with a new program. Handlers in the old memory and the other threads are gone, and files opened with O_CLOEXEC are closed. Redirection in a shell works because the other descriptors stay.",
    },
  },
  {
    prompt: {
      ko: "waitpid 가 준 상태 값이 0x000f 입니다. 올바르게 읽은 것은?",
      en: "waitpid gives the status value 0x000f. Which reading is right?",
    },
    choices: [
      { ko: "종료 코드 15 로 스스로 끝났다", en: "It ended by itself with exit code 15" },
      { ko: "시그널 15(SIGTERM)로 끝났다", en: "Signal 15 (SIGTERM) ended it" },
      { ko: "WEXITSTATUS 가 0 이므로 성공했다", en: "WEXITSTATUS is 0, so it succeeded" },
      { ko: "아직 끝나지 않았다", en: "It has not ended yet" },
    ],
    answer: 1,
    explanation: {
      ko: "하위 7비트가 0 도 0x7f(멈춤)도 아니면 시그널로 끝난 것이고, 그 값이 시그널 번호입니다. 종료 코드 15 라면 0x0f00 입니다. WIFEXITED 를 확인하지 않고 WEXITSTATUS 를 읽으면 0 이 나와 성공으로 잘못 봅니다.",
      en: "If the lower 7 bits are neither 0 nor 0x7f (stopped), a signal ended it, and they hold its number. Exit code 15 would be 0x0f00. Reading WEXITSTATUS without checking WIFEXITED gives 0 and looks like success.",
    },
  },
  {
    prompt: {
      ko: "waitpid(-1, &st, WNOHANG) 이 0 을 돌려주었습니다. 무슨 뜻일까요?",
      en: "waitpid(-1, &st, WNOHANG) returned 0. What does that mean?",
    },
    choices: [
      { ko: "자식이 종료 코드 0 으로 끝났다", en: "A child ended with exit code 0" },
      { ko: "기다릴 자식이 하나도 없다", en: "There is no child to wait for" },
      {
        ko: "자식은 있지만 아직 끝난 자식이 없다",
        en: "There are children, but none has ended yet",
      },
      { ko: "호출이 실패했다", en: "The call failed" },
    ],
    answer: 2,
    explanation: {
      ko: "0 은 나중에 다시 물어보라는 뜻입니다. 자식이 하나도 없으면 -1 과 ECHILD 이고, 자식을 거두었으면 그 PID 가 돌아옵니다. 종료 코드는 반환값이 아니라 st 에 있습니다.",
      en: "0 says ask again later. With no children at all you get -1 and ECHILD, and if a child was reaped you get its PID. The exit code is in st, not in the return value.",
    },
  },
  {
    prompt: {
      ko: "server 가 이중 fork 로 작업을 띄웠습니다. 중간 프로세스가 끝난 뒤 그 작업이 끝나면 누가 거둘까요?",
      en: "server starts a job with a double fork. The middle process has ended. When the job ends, who reaps it?",
    },
    choices: [
      { ko: "server", en: "server" },
      { ko: "PID 1 이나 가장 가까운 subreaper", en: "PID 1 or the nearest subreaper" },
      { ko: "아무도 거두지 않아 좀비로 남는다", en: "Nobody, so it stays a zombie" },
      { ko: "작업 스스로", en: "The job itself" },
    ],
    answer: 1,
    explanation: {
      ko: "부모인 중간 프로세스가 끝나는 순간 작업은 입양됩니다. 새 부모는 살아 있는 가장 가까운 subreaper 조상이고, 없으면 PID 1 입니다. server 는 손자인 그 작업을 기다릴 수 없고, 기다릴 필요도 없습니다.",
      en: "The job is adopted the moment its parent, the middle process, ends. The new parent is the nearest living ancestor that is a subreaper, or PID 1. server cannot wait for a grandchild, and does not need to.",
    },
  },
  {
    prompt: {
      ko: "JDK 21 이 리눅스에서 ProcessBuilder.start() 를 처리하는 기본 방식은?",
      en: "By default, how does JDK 21 handle ProcessBuilder.start() on Linux?",
    },
    choices: [
      {
        ko: "fork 로 JVM 을 복사한 뒤 명령을 exec 한다",
        en: "It copies the JVM with fork and then execs the command",
      },
      {
        ko: "새 스레드를 만들어 명령을 JVM 안에서 실행한다",
        en: "It makes a thread and runs the command inside the JVM",
      },
      { ko: "셸을 띄워 명령을 맡긴다", en: "It starts a shell and passes it the command" },
      {
        ko: "posix_spawn 으로 jspawnhelper 를 띄우고, 그것이 명령을 exec 한다",
        en: "It starts jspawnhelper with posix_spawn, which execs the command",
      },
    ],
    answer: 3,
    explanation: {
      ko: "메모리를 많이 쓰는 JVM 에서는 fork 가 ENOMEM 으로 실패할 수 있습니다. 그래서 posix_spawn 으로 작은 도우미를 먼저 띄우고, 도우미가 서술자와 작업 디렉터리를 준비한 뒤 같은 PID 로 명령을 exec 합니다.",
      en: "In a JVM that uses a lot of memory, fork can fail with ENOMEM. So posix_spawn starts a small helper first, and the helper sorts out descriptors and the working directory and then execs the command under the same PID.",
    },
  },
];
