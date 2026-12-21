// fork: 한 번 부르고 두 번 돌아온다 확인 퀴즈 (OS-019).
import type { QuizQuestion } from "@/lib/quiz";

export const FORK_RETURNS_TWICE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PID 100 인 프로세스가 fork() 를 불러 PID 200 인 자식이 생겼습니다. 두 프로세스에서 fork() 가 돌려준 값은?",
      en: "A process with PID 100 calls fork() and a child with PID 200 appears. What does fork() return in each process?",
    },
    choices: [
      { ko: "부모는 0, 자식은 100", en: "0 in the parent, 100 in the child" },
      { ko: "부모는 200, 자식은 0", en: "200 in the parent, 0 in the child" },
      { ko: "둘 다 200", en: "200 in both" },
      {
        ko: "부모만 200 을 받고 자식은 아무것도 받지 않는다",
        en: "The parent gets 200 and the child gets nothing",
      },
    ],
    answer: 1,
    explanation: {
      ko: "fork 는 한 번 부르면 두 프로세스에서 한 번씩 돌아온다. 부모는 새 자식의 PID 를, 자식은 0 을 받는다. 자식이 자기 부모를 알고 싶으면 getppid() 를 부른다.",
      en: "One call to fork returns once in each process: the parent gets the new child's PID and the child gets 0. A child that wants its parent's PID calls getppid().",
    },
  },
  {
    prompt: {
      ko: "fork 뒤에 자식이 변수 x 를 9 로 바꾸고, 열어 둔 3번 파일에 6바이트를 썼습니다. 부모에게 보이는 것은?",
      en: "After fork the child sets a variable x to 9 and writes 6 bytes to the file open as descriptor 3. What does the parent see?",
    },
    choices: [
      {
        ko: "부모의 x 도 9 가 되고, 3번의 위치는 0 그대로다",
        en: "Its x becomes 9 too, and descriptor 3 is still at offset 0",
      },
      {
        ko: "부모의 x 도 9 가 되고, 부모가 쓰면 자식의 글을 덮어쓴다",
        en: "Its x becomes 9 too, and its write overwrites the child's bytes",
      },
      {
        ko: "부모의 x 는 그대로이고, 부모가 3번에 쓰면 자식이 쓴 6바이트 뒤에 이어진다",
        en: "Its x is unchanged, and when it writes to descriptor 3 the bytes go after the child's 6",
      },
      {
        ko: "부모의 x 는 그대로이고, 부모가 쓰면 파일 처음부터 덮어쓴다",
        en: "Its x is unchanged, and its write starts again at the beginning of the file",
      },
    ],
    answer: 2,
    explanation: {
      ko: "메모리는 fork 뒤로 따로라 자식의 x 만 바뀐다. 서술자 표는 복사되지만 두 3번은 같은 열린 파일 설명을 가리켜 위치를 함께 쓴다. 그래서 부모의 글은 6 에서 이어진다.",
      en: "Memory is separate after fork, so only the child's x changes. The descriptor table is copied, but both descriptors 3 refer to the same open file description and share its offset, so the parent continues at 6.",
    },
  },
  {
    prompt: {
      ko: "pid_t pid = fork(); 다음 줄에서 반환값을 확인하지 않고 kill(pid, SIGTERM) 을 불렀습니다. fork 가 실패했다면 무슨 일이 생기나?",
      en: "The line after pid_t pid = fork(); calls kill(pid, SIGTERM) without checking the value. What happens if fork failed?",
    },
    choices: [
      {
        ko: "pid 가 -1 이라, PID 1 과 자기 자신을 뺀 보낼 수 있는 모든 프로세스에 SIGTERM 이 간다",
        en: "pid is -1, so SIGTERM goes to every process it may signal except PID 1 and itself",
      },
      { ko: "pid 가 0 이라 아무 일도 없다", en: "pid is 0, so nothing happens" },
      { ko: "커널이 실패한 자식만 골라 끝낸다", en: "The kernel ends only the child that failed" },
      {
        ko: "fork 가 실패하면 프로그램이 그 자리에서 끝나므로 이 줄은 실행되지 않는다",
        en: "A failed fork ends the program on the spot, so this line never runs",
      },
    ],
    answer: 0,
    explanation: {
      ko: "fork 가 실패하면 자식은 생기지 않고 부모에 -1 이 돌아온다(프로세스 수 한도라면 errno 는 EAGAIN). kill 의 pid 가 -1 이면 보낼 권한이 있는 모든 프로세스가 대상이라, 반환값 -1 은 꼭 먼저 확인한다.",
      en: "A failed fork creates no child and returns -1 to the parent (errno is EAGAIN for a process limit). kill with pid -1 targets every process the caller may signal, so always check for -1 first.",
    },
  },
];
