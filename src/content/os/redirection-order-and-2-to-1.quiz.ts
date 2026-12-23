// 순서가 중요하다: > out 2>&1 대 2>&1 > out 레슨의 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const REDIRECTION_ORDER_AND_2_TO_1_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "./run.sh 2>&1 > out.txt 를 실행했다. run.sh 가 표준 오류(fd 2)로 찍은 줄은 어디로 가나?",
      en: "You run ./run.sh 2>&1 > out.txt. Where do lines printed by run.sh to standard error (fd 2) go?",
    },
    choices: [
      { ko: "out.txt", en: "out.txt" },
      { ko: "터미널", en: "The terminal" },
      { ko: "out.txt 와 터미널 둘 다", en: "Both out.txt and the terminal" },
      { ko: "어디에도 출력되지 않고 버려진다", en: "Discarded silently" },
    ],
    answer: 1,
    explanation: {
      ko: "리다이렉션은 왼쪽부터 평가된다. 2>&1 이 먼저라 2번은 그때 1번이 가리키던 터미널을 복사하고, 뒤따르는 > out.txt 는 1번만 파일로 옮긴다.",
      en: "Redirections evaluate left to right. 2>&1 runs first and copies the terminal from fd 1, then > out.txt redirects only fd 1 to out.txt.",
    },
  },
  {
    prompt: {
      ko: "표준 출력과 표준 오류를 모두 app.log 파일 하나에 모으는 이식성 있는 POSIX 셸 문법은?",
      en: "Which portable POSIX shell syntax sends both standard output and standard error to app.log?",
    },
    choices: [
      { ko: "cmd > app.log 2>&1", en: "cmd > app.log 2>&1" },
      { ko: "cmd 2>&1 > app.log", en: "cmd 2>&1 > app.log" },
      { ko: "cmd &> app.log", en: "cmd &> app.log" },
      { ko: "cmd 1>&2 > app.log", en: "cmd 1>&2 > app.log" },
    ],
    answer: 0,
    explanation: {
      ko: "> app.log 로 1번을 먼저 파일로 돌린 뒤 2>&1 로 2번에 복사해야 두 출력이 모두 파일로 간다. &> 는 bash 전용 확장이다.",
      en: "Redirect fd 1 with > app.log first, then copy it to fd 2 with 2>&1. &> is a bash extension rather than portable POSIX syntax.",
    },
  },
  {
    prompt: {
      ko: "2>&1 이 실행될 때 커널이 실제로 수행하는 동작을 가장 정확히 설명한 것은?",
      en: "Which best describes what the kernel actually does when 2>&1 runs?",
    },
    choices: [
      {
        ko: "앞으로 1번이 바뀔 때마다 2번도 자동으로 따라 바뀌게 연결한다",
        en: "Permanently binds fd 2 to follow any future changes to fd 1",
      },
      {
        ko: "1번 파일의 기존 내용을 2번 파일로 복사한다",
        en: "Copies existing bytes from fd 1 into fd 2",
      },
      {
        ko: "dup2(1, 2) 로 그 시점에 1번이 가리키는 열린 파일 설명 참조를 2번 칸에 복사한다",
        en: "Calls dup2(1, 2) to copy fd 1's current open file description reference into slot 2",
      },
      {
        ko: "2번을 닫고 모든 오류 메시지를 버린다",
        en: "Closes fd 2 and discards all error messages",
      },
    ],
    answer: 2,
    explanation: {
      ko: "2>&1 은 dup2(1, 2) 로 그 순간 1번이 가리키는 대상을 2번에 복제할 뿐, 이후 1번이 바뀌어도 2번을 따라 옮기지 않는다.",
      en: "2>&1 runs dup2(1, 2), copying fd 1's current target into fd 2; subsequent changes to fd 1 do not move fd 2.",
    },
  },
  {
    prompt: {
      ko: "우분투의 /bin/sh(dash) 스크립트 안에서 ./both.sh &> out.txt 를 실행하면 벌어지는 일은?",
      en: "What happens when you run ./both.sh &> out.txt inside an Ubuntu /bin/sh (dash) script?",
    },
    choices: [
      {
        ko: "bash 와 똑같이 표준 출력과 오류가 out.txt 에 저장된다",
        en: "Both stdout and stderr are saved in out.txt just like in bash",
      },
      {
        ko: "구문 오류로 스크립트가 즉시 종료된다",
        en: "The script immediately exits with a syntax error",
      },
      { ko: "표준 오류만 out.txt 에 저장된다", en: "Only stderr is saved to out.txt" },
      {
        ko: "&(백그라운드 실행)와 > out.txt 가 따로 해석되어 both.sh 는 터미널에 출력하고 out.txt 는 0바이트 빈 파일이 된다",
        en: "& (background) and > out.txt parse separately, so both.sh prints to the terminal and out.txt stays 0 bytes",
      },
    ],
    answer: 3,
    explanation: {
      ko: "&> 는 bash 전용 확장이다. dash 는 & 에서 명령을 백그라운드로 자르고 뒤의 > out.txt 를 별도 빈 리다이렉션으로 처리한다.",
      en: "&> is a bash extension. dash splits on & to background the command and treats > out.txt as a separate empty redirection.",
    },
  },
];
