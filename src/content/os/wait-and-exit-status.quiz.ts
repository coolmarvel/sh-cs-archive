// wait 와 상태 값 확인 퀴즈 (OS-019).
import type { QuizQuestion } from "@/lib/quiz";

export const WAIT_AND_EXIT_STATUS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "자식이 SIGTERM 으로 죽었는데, 부모가 WIFEXITED 를 묻지 않고 WEXITSTATUS(st) 만 읽었습니다. 얼마가 나오나?",
      en: "A child was killed by SIGTERM, and the parent read WEXITSTATUS(st) without asking WIFEXITED first. What does it get?",
    },
    choices: [
      { ko: "15", en: "15" },
      { ko: "143", en: "143" },
      { ko: "0", en: "0" },
      { ko: "-1", en: "-1" },
    ],
    answer: 2,
    explanation: {
      ko: "st 는 0x000f 이고, WEXITSTATUS 는 높은 8비트를 꺼내므로 0 이다. 성공처럼 보이는 값이라 위험하다. WIFSIGNALED 를 먼저 묻고 WTERMSIG 로 15 를 읽는다.",
      en: "st is 0x000f and WEXITSTATUS takes the high 8 bits, so it reads 0, which looks like success. Ask WIFSIGNALED first and read 15 with WTERMSIG.",
    },
  },
  {
    prompt: {
      ko: "waitpid(-1, &st, WNOHANG) 가 0 을 돌려주는 때는?",
      en: "When does waitpid(-1, &st, WNOHANG) return 0?",
    },
    choices: [
      {
        ko: "자식은 있지만 아직 아무도 상태가 바뀌지 않았을 때",
        en: "When there are children but none has changed state yet",
      },
      { ko: "자식이 exit(0) 으로 끝났을 때", en: "When a child ended with exit(0)" },
      { ko: "자식이 하나도 없을 때", en: "When there are no children at all" },
      { ko: "자식이 멈췄을 때", en: "When a child has stopped" },
    ],
    answer: 0,
    explanation: {
      ko: "WNOHANG 는 기다리지 않는다는 뜻이다. 끝난 자식이 없으면 0 을 바로 돌려준다. exit(0) 으로 끝난 자식은 그 PID 가 돌아오고, 자식이 없으면 -1 과 ECHILD 가 온다.",
      en: "WNOHANG means do not wait. With no ended child it returns 0 at once. A child that ended with exit(0) is returned by its PID, and with no children you get -1 and ECHILD.",
    },
  },
  {
    prompt: {
      ko: "exit(300) 으로 끝난 자식을 거두었습니다. WEXITSTATUS(st) 는?",
      en: "A child that ended with exit(300) is reaped. What is WEXITSTATUS(st)?",
    },
    choices: [
      { ko: "300", en: "300" },
      { ko: "255", en: "255" },
      { ko: "0", en: "0" },
      { ko: "44", en: "44" },
    ],
    answer: 3,
    explanation: {
      ko: "종료 코드는 낮은 8비트만 남는다. 300 은 0x12c 이고 낮은 8비트는 0x2c, 곧 44 다. 셸에서 sh -c 'exit 300' 뒤의 $? 도 44 였다.",
      en: "Only the low 8 bits of the exit code are kept. 300 is 0x12c, whose low 8 bits are 0x2c, that is 44. In the shell, $? after sh -c 'exit 300' was 44 too.",
    },
  },
];
