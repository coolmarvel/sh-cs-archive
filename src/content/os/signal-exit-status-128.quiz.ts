// "시그널과 종료 상태: 128+N, 130, 137, 143 읽기" 확인 퀴즈 (OS-007)
import type { QuizQuestion } from "@/lib/quiz";

export const SIGNAL_EXIT_STATUS_128_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "컨테이너나 배치 작업이 별다른 오류 로그 없이 종료 코드 137 로 갑자기 끝났습니다. 137 이 뜻하는 시그널과 먼저 점검할 원인은?",
      en: "A container or batch job abruptly exits with code 137 and no error log. What signal does 137 represent, and what should you check first?",
    },
    choices: [
      { ko: "SIGTERM(15)이며 정상 종료 절차다.", en: "SIGTERM (15), a normal shutdown." },
      {
        ko: "SIGKILL(9, 128+9)이며 kill -9 강제 종료, 유예 시간 초과, 또는 OOM killer 개입을 의심해야 한다.",
        en: "SIGKILL (9, 128+9), pointing to kill -9, stop timeout expiry, or the OOM killer.",
      },
      { ko: "SIGINT(2)이며 Ctrl+C 가 눌렸다.", en: "SIGINT (2), meaning Ctrl+C was pressed." },
      { ko: "명령을 찾지 못해 셸이 돌려준 코드다.", en: "A shell code meaning command not found." },
    ],
    answer: 1,
    explanation: {
      ko: "137 은 128 + 9 로 SIGKILL 종료입니다. 강제 종료(kill -9), 컨테이너 유예 시간 초과, 또는 메모리 부족으로 인한 OOM killer 가 대표적 원인입니다.",
      en: "137 equals 128 + 9 (SIGKILL), typically caused by kill -9, a stop timeout, or the OOM killer.",
    },
  },
  {
    prompt: {
      ko: "bash -c 'exit 300' 을 실행한 직후 echo $? 의 출력은 무엇인가요?",
      en: "Right after running bash -c 'exit 300', what does echo $? print?",
    },
    choices: [
      { ko: "300", en: "300" },
      { ko: "255", en: "255" },
      { ko: "44", en: "44" },
      { ko: "127", en: "127" },
    ],
    answer: 2,
    explanation: {
      ko: "_exit(2) 는 종료 코드의 하위 8비트(status & 0xFF)만 부모에게 전달합니다. 300 - 256 = 44 가 됩니다.",
      en: "_exit(2) passes only the low 8 bits (status & 0xFF) to the parent: 300 - 256 = 44.",
    },
  },
  {
    prompt: {
      ko: "프로그램이 SIGTERM 처리기 안에서 정리를 마친 뒤 스스로 exit(143) 을 호출해 끝났습니다. 부모가 waitpid 로 받은 상태 매크로 결과는?",
      en: "A program catches SIGTERM, cleans up, and calls exit(143) itself. What do waitpid status macros report to its parent?",
    },
    choices: [
      {
        ko: "WIFSIGNALED 가 참이고 WTERMSIG 가 15 다.",
        en: "WIFSIGNALED is true and WTERMSIG is 15.",
      },
      {
        ko: "WIFEXITED 가 참이고 WEXITSTATUS 가 143 이며 WIFSIGNALED 는 거짓이다.",
        en: "WIFEXITED is true with WEXITSTATUS 143, and WIFSIGNALED is false.",
      },
      {
        ko: "WIFEXITED 와 WIFSIGNALED 가 둘 다 참이다.",
        en: "Both WIFEXITED and WIFSIGNALED are true.",
      },
      { ko: "WEXITSTATUS 가 0 으로 바뀐다.", en: "WEXITSTATUS becomes 0." },
    ],
    answer: 1,
    explanation: {
      ko: "셸 $? 에서는 143 으로 똑같이 보이지만, 스스로 exit(143) 을 호출했으므로 커널 wait 상태에는 시그널 종료가 아니라 정상 종료 코드 143(WIFEXITED=1)으로 기록됩니다.",
      en: "Although shell $? shows 143, calling exit(143) records a normal exit (WIFEXITED=1, status 143) rather than signal termination.",
    },
  },
  {
    prompt: {
      ko: "셸에서 종료 상태 126 과 127 의 차이로 옳은 것은?",
      en: "What is the difference between shell exit statuses 126 and 127?",
    },
    choices: [
      { ko: "126 은 SIGINT, 127 은 SIGTERM 이다.", en: "126 is SIGINT and 127 is SIGTERM." },
      {
        ko: "126 은 명령 파일을 찾았으나 실행할 수 없을 때, 127 은 명령 자체를 찾지 못했을 때다.",
        en: "126 means the command was found but is not executable; 127 means the command was not found.",
      },
      {
        ko: "126 은 명령 없음, 127 은 실행 권한 없음이다.",
        en: "126 means not found and 127 means not executable.",
      },
      { ko: "둘 다 SIGPIPE 를 뜻한다.", en: "Both mean SIGPIPE." },
    ],
    answer: 1,
    explanation: {
      ko: "bash 규칙에 따라 명령을 찾았지만 실행 권한이 없거나 실행할 수 없으면 126, PATH 에서 명령 자체를 찾지 못하면 127 이 됩니다.",
      en: "In bash, 126 means found but cannot execute, whereas 127 means command not found.",
    },
  },
];
