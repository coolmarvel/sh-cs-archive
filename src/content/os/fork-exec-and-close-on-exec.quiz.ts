// fork, exec 와 close-on-exec: fd 가 살아남을 때와 닫힐 때 레슨의 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const FORK_EXEC_AND_CLOSE_ON_EXEC_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "프로세스가 fd 3(O_CLOEXEC 켬)과 fd 4(기본값, 끔)를 연 채 execve() 로 새 프로그램을 실행했다. 새 프로그램 시작 시 두 번호의 상태는?",
      en: "A process opens fd 3 with O_CLOEXEC set and fd 4 with default flags (unset), then calls execve(). What is their state in the new program?",
    },
    choices: [
      { ko: "3과 4 모두 닫힌다", en: "Both 3 and 4 are closed" },
      { ko: "3과 4 모두 열려 있다", en: "Both 3 and 4 remain open" },
      {
        ko: "3은 자동으로 닫히고(EBADF), 4는 열려 있다",
        en: "3 is closed automatically (EBADF), while 4 remains open",
      },
      { ko: "4만 닫히고 3은 열려 있다", en: "Only 4 is closed while 3 stays open" },
    ],
    answer: 2,
    explanation: {
      ko: "execve(2) 뒤에도 fd 는 기본으로 유지되며, FD_CLOEXEC 표시가 켜진 번호(3)만 커널이 자동으로 닫는다.",
      en: "By default, descriptors remain open across execve(2); only those with FD_CLOEXEC set (fd 3) are closed automatically.",
    },
  },
  {
    prompt: {
      ko: "O_CLOEXEC 이 켜진 fd 3 을 dup2(3, 5) 로 복제했다. 새 번호 fd 5 의 FD_CLOEXEC 플래그는 어떻게 되나?",
      en: "You duplicate fd 3 (which has O_CLOEXEC set) using dup2(3, 5). What is the FD_CLOEXEC flag on the new fd 5?",
    },
    choices: [
      {
        ko: "꺼진다(0). 따라서 execve 를 지나도 fd 5 는 살아남는다",
        en: "It is cleared (0), so fd 5 survives across execve",
      },
      { ko: "원본 3번과 같게 켜진다(1)", en: "It is copied as set (1) from fd 3" },
      { ko: "dup2 가 EACCES 오류로 실패한다", en: "dup2 fails with EACCES" },
      {
        ko: "원본 3번의 표시까지 함께 꺼진다",
        en: "It also clears FD_CLOEXEC on the original fd 3",
      },
    ],
    answer: 0,
    explanation: {
      ko: "dup(2) 명세대로 dup2 로 만든 복제본의 FD_CLOEXEC 은 항상 꺼진다. 복제본에도 원자적으로 켜려면 dup3(3, 5, O_CLOEXEC) 을 써야 한다.",
      en: "Per dup(2), the duplicate produced by dup2 always has FD_CLOEXEC cleared. Use dup3(3, 5, O_CLOEXEC) to set it atomically on the duplicate.",
    },
  },
  {
    prompt: {
      ko: "{ /bin/echo one; /bin/echo two; } > f 와 echo one > f; echo two > f 의 파일 f 결과가 다른 까닭은?",
      en: "Why do { /bin/echo one; /bin/echo two; } > f and echo one > f; echo two > f leave different contents in f?",
    },
    choices: [
      {
        ko: "중괄호는 항상 O_APPEND 로 열기 때문이다",
        en: "Braces always open files with O_APPEND",
      },
      {
        ko: "중괄호 묶음은 f 를 한 번 열어 두 자식이 같은 오프셋을 공유하지만, 따로 > f 를 쓰면 매번 O_TRUNC 로 비우기 때문이다",
        en: "The brace group opens f once so both children share one offset, whereas separate > f truncates f each time",
      },
      {
        ko: "echo 는 파일에 한 줄만 쓸 수 있기 때문이다",
        en: "echo can only write one line per file",
      },
      {
        ko: "fork 된 자식은 표준 출력 1번을 물려받지 못하기 때문이다",
        en: "Forked children do not inherit fd 1",
      },
    ],
    answer: 1,
    explanation: {
      ko: "묶음에 > f 를 한 번만 걸면 두 명령이 fork 로 같은 열린 파일 설명(오프셋)을 물려받아 one 뒤에 two 를 이어 쓴다. 따로 > f 하면 둘째 명령 전에 f 가 비워진다.",
      en: "Redirecting the group once lets both forked commands share one open file description and offset, keeping both lines; separate > f truncates before the second echo.",
    },
  },
  {
    prompt: {
      ko: "다중 스레드 프로그램에서 open() 뒤 따로 fcntl(fd, F_SETFD, FD_CLOEXEC) 을 부르는 대신 open(..., O_CLOEXEC) 을 쓰는 까닭은?",
      en: "Why should multithreaded programs pass O_CLOEXEC to open() instead of calling fcntl(fd, F_SETFD, FD_CLOEXEC) afterwards?",
    },
    choices: [
      {
        ko: "fcntl 은 리눅스에서 FD_CLOEXEC 을 지원하지 않기 때문이다",
        en: "fcntl does not support FD_CLOEXEC on Linux",
      },
      {
        ko: "O_CLOEXEC 을 쓰면 파일 읽기 속도가 두 배 빨라지기 때문이다",
        en: "O_CLOEXEC doubles file read throughput",
      },
      {
        ko: "O_CLOEXEC 은 파일 권한을 자동으로 0600 으로 바꾸기 때문이다",
        en: "O_CLOEXEC automatically sets file permissions to 0600",
      },
      {
        ko: "open 과 fcntl 사이의 틈에 다른 스레드가 fork + execve 를 실행해 fd 가 새어 나가는 경합을 막기 때문이다",
        en: "To avoid the race window between open and fcntl where another thread could fork and execve, leaking the fd",
      },
    ],
    answer: 3,
    explanation: {
      ko: "open 과 fcntl 은 두 번의 시스템 호출이라 그 사이에 다른 스레드가 fork + execve 하면 표시가 켜지기 전에 fd 가 자식에게 넘어간다. O_CLOEXEC 은 열림과 동시에 원자적으로 표시를 켠다.",
      en: "Between separate open and fcntl calls, another thread can fork and execve before FD_CLOEXEC is set. O_CLOEXEC sets the flag atomically during open.",
    },
  },
];
