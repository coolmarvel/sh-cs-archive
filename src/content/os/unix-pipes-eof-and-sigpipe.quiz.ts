// 파이프: 셸의 연결, EOF, SIGPIPE, 버퍼 막힘 레슨의 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const UNIX_PIPES_EOF_AND_SIGPIPE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "부모가 pipe 를 만들고 fork 해 자식이 읽게 했다. 부모는 쓰고 나서 자기 쓰는 끝을 닫았는데 자식의 read 가 끝나지 않는다. 가장 그럴듯한 까닭은?",
      en: "A parent creates a pipe and forks a child to read from it. The parent writes and closes its write end, yet the child's read() never finishes. What is the most likely cause?",
    },
    choices: [
      { ko: "파이프 버퍼가 가득 찼다", en: "The pipe buffer is full" },
      {
        ko: "자식이 fork 로 물려받은 자기 쓰는 끝을 닫지 않아 쓰는 끝이 하나 남아 있다",
        en: "The child never closed its own inherited copy of the write end, leaving one writer open",
      },
      { ko: "부모가 읽는 끝을 닫았다", en: "The parent closed its read end" },
      { ko: "자식이 SIGPIPE 를 받았다", en: "The child received SIGPIPE" },
    ],
    answer: 1,
    explanation: {
      ko: "읽는 쪽은 쓰는 끝을 가리키는 모든 파일 서술자가 닫혀야 EOF(0) 를 받는다. fork 뒤 자식이 자기 쓰는 끝을 닫지 않으면 쓰는 끝 참조가 1 로 남아 영원히 기다린다.",
      en: "read() returns EOF (0) only when every descriptor for the write end is closed. If the reading child keeps its inherited write end open, one write reference remains and read() blocks forever.",
    },
  },
  {
    prompt: {
      ko: "bash 에서 yes | head -n 1 을 실행한 뒤 echo ${PIPESTATUS[@]} 를 보면 141 0 이 나온다. 141 의 뜻은?",
      en: "In bash, echo ${PIPESTATUS[@]} after yes | head -n 1 prints 141 0. What does 141 mean?",
    },
    choices: [
      { ko: "yes 가 141줄을 출력했다", en: "yes printed 141 lines" },
      { ko: "파이프 버퍼 크기가 141바이트다", en: "The pipe buffer size is 141 bytes" },
      { ko: "head 가 구문 오류로 종료했다", en: "head exited with a syntax error" },
      {
        ko: "head 종료로 읽는 끝이 닫힌 뒤 yes 가 쓰다 SIGPIPE(13번)로 끝났다 (128 + 13)",
        en: "After head exited and closed the read end, yes wrote and died from SIGPIPE (13): 128 + 13",
      },
    ],
    answer: 3,
    explanation: {
      ko: "head 가 한 줄을 읽고 끝나 모든 읽는 끝이 닫혔다. 그 뒤 yes 가 쓰자 커널이 SIGPIPE(13) 를 보냈고, bash 는 치명적 신호 N 의 종료 코드를 128+N 으로 기록한다.",
      en: "Once head exits, no readers remain; yes writes and receives SIGPIPE (13). bash encodes termination by signal N as 128 + N.",
    },
  },
  {
    prompt: {
      ko: "cmd 2>&1 | less 에서 표준 오류(2번)도 파이프로 넘어가는 까닭은?",
      en: "Why does standard error (fd 2) also go into the pipe in cmd 2>&1 | less?",
    },
    choices: [
      {
        ko: "셸이 파이프 연결을 각 명령의 리다이렉션보다 먼저 처리해 2>&1 시점에 1번이 이미 파이프이기 때문이다",
        en: "The shell wires the pipe before handling each command's redirections, so fd 1 is already the pipe when 2>&1 runs",
      },
      {
        ko: "파이프 | 는 기본적으로 1번과 2번을 모두 잇기 때문이다",
        en: "The | operator always connects both fd 1 and fd 2 by default",
      },
      { ko: "less 가 2번을 자동으로 가로채기 때문이다", en: "less automatically intercepts fd 2" },
      {
        ko: "2>&1 은 파이프 뒤 명령에 걸리기 때문이다",
        en: "2>&1 applies to the command after the pipe",
      },
    ],
    answer: 0,
    explanation: {
      ko: "POSIX 셸과 bash 는 파이프 연결을 명령별 리다이렉션보다 먼저 수행한다. 그래서 2>&1 이 실행될 때 1번은 이미 파이프 쓰는 끝이고 2번도 그 대상을 복사한다.",
      en: "Per POSIX and bash, pipeline connections are set up before individual redirections, so fd 1 already points to the pipe write end when 2>&1 copies it.",
    },
  },
  {
    prompt: {
      ko: "프로세스가 SIGPIPE 신호를 무시하도록 설정한 상태에서, 읽는 쪽이 모두 닫힌 파이프에 write() 를 부르면 어떻게 되나?",
      en: "If a process ignores SIGPIPE and calls write() on a pipe whose read ends are all closed, what happens?",
    },
    choices: [
      { ko: "데이터가 65,536바이트까지 버퍼에 쌓인다", en: "Data buffers up to 65,536 bytes" },
      { ko: "write() 가 0 을 돌려주고 정상 종료한다", en: "write() returns 0 cleanly" },
      {
        ko: "write() 가 -1 을 돌려주고 errno 가 EPIPE(32) 로 설정된다",
        en: "write() returns -1 with errno set to EPIPE (32)",
      },
      {
        ko: "읽는 쪽이 새로 열릴 때까지 영원히 막힌다",
        en: "write() blocks forever until a new reader opens it",
      },
    ],
    answer: 2,
    explanation: {
      ko: "pipe(7) 에 따르면 읽는 끝이 없는 파이프에 쓰면 SIGPIPE 가 발생하고, 프로세스가 이를 무시하면 write 가 실패(-1)하며 EPIPE(x86-64 리눅스 32)를 돌려준다.",
      en: "Per pipe(7), writing to a pipe with no readers raises SIGPIPE; when SIGPIPE is ignored, write() returns -1 with errno EPIPE (32 on x86-64 Linux).",
    },
  },
];
