// 출력이 두 번 나오는 까닭: 버퍼도 복사된다 확인 퀴즈 (OS-019).
import type { QuizQuestion } from "@/lib/quiz";

export const FORK_AND_STDIO_BUFFERS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: 'printf("step 1\\n"); 다음에 fork 하고, 자식은 main 에서 return 0 으로 끝나고, 부모는 기다린 뒤 step 2 를 찍습니다. ./step | cat 으로 돌리면 step 1 은 몇 번 나오나?',
      en: 'After printf("step 1\\n") the program forks; the child returns 0 from main and the parent waits, then prints step 2. Run as ./step | cat, how many times does step 1 appear?',
    },
    choices: [
      { ko: "0번", en: "0 times" },
      { ko: "1번", en: "Once" },
      { ko: "2번", en: "Twice" },
      { ko: "3번", en: "Three times" },
    ],
    answer: 2,
    explanation: {
      ko: "파이프면 표준 출력이 완전 버퍼라 step 1 이 fork 할 때까지 버퍼에 남는다. 버퍼째 복사되고, main 에서 돌아오는 자식과 나중에 끝나는 부모가 한 번씩 비워 두 번 나온다.",
      en: "On a pipe stdout is fully buffered, so step 1 is still in the buffer at fork time. The buffer is copied, and both the child returning from main and the parent at its end flush it: twice.",
    },
  },
  {
    prompt: {
      ko: "printf 한 번과 fork 두 번인 프로그램이 터미널에서는 x 한 줄, 파일로 보내면 x 네 줄을 남깁니다. 까닭은?",
      en: "A program with one printf and two forks prints one x on a terminal but writes four x lines to a file. Why?",
    },
    choices: [
      {
        ko: "파일 쪽 커널이 같은 줄을 네 번 되풀이해 적는다",
        en: "The kernel repeats the line four times for files",
      },
      { ko: "터미널은 fork 를 한 번만 허락한다", en: "A terminal allows only one fork" },
      {
        ko: "파일로 보내면 printf 가 프로세스마다 한 번씩 다시 실행된다",
        en: "Writing to a file makes printf run again in every process",
      },
      {
        ko: "터미널이면 줄 버퍼라 fork 전에 비워지고, 파일이면 완전 버퍼라 x 가 남은 버퍼가 넷으로 복사된다",
        en: "On a terminal it is line buffered and flushed before fork; to a file it is fully buffered, so the buffer holding x is copied into four",
      },
    ],
    answer: 3,
    explanation: {
      ko: "printf 는 한 번만 실행된다. 다른 것은 비우는 때다. 터미널은 줄이 끝나면 바로 비우고, 파일은 끝날 때 비우므로 x 가 남은 버퍼가 네 프로세스에 복사되어 저마다 한 번씩 나간다.",
      en: "printf runs only once. What differs is when the buffer is flushed: at once per line on a terminal, but only at exit for a file, so the buffer holding x is copied to four processes and each flushes it.",
    },
  },
  {
    prompt: {
      ko: "fork 한 자식이 할 일을 마치고 끝날 때, 부모에게서 복사된 stdio 버퍼를 비우지 않으려면 무엇으로 끝내야 하나?",
      en: "When a forked child is done, which call ends it without flushing the stdio buffer it copied from the parent?",
    },
    choices: [
      { ko: "exit(0)", en: "exit(0)" },
      { ko: "_exit(0)", en: "_exit(0)" },
      { ko: "main 에서 return 0", en: "return 0 from main" },
      { ko: "fflush(stdout) 을 부른 뒤 exit(0)", en: "fflush(stdout), then exit(0)" },
    ],
    answer: 1,
    explanation: {
      ko: "exit 와 main 에서의 return 은 끝나기 전에 stdio 스트림을 모두 비운다. _exit 는 비우지 않고 바로 끝난다. fflush 를 먼저 부르면 복사된 글을 오히려 바로 내보낸다.",
      en: "exit and returning from main both flush every stdio stream before ending. _exit ends at once without flushing. Calling fflush first would send the copied text out right away.",
    },
  },
];
