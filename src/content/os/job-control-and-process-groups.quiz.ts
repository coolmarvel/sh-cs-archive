// "터미널 키, 작업 제어와 ps 상태 글자" 확인 퀴즈 (OS-007)
import type { QuizQuestion } from "@/lib/quiz";

export const JOB_CONTROL_AND_PROCESS_GROUPS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "터미널에서 cat big.log | grep ERROR 를 실행하는 도중 Ctrl+C 를 누르면 SIGINT 는 누구에게 전달되나요?",
      en: "While cat big.log | grep ERROR is running in a terminal, who receives SIGINT when you press Ctrl+C?",
    },
    choices: [
      { ko: "파이프라인 맨 앞의 cat 프로세스만 받는다.", en: "Only the first process (cat)." },
      { ko: "파이프라인 맨 뒤의 grep 프로세스만 받는다.", en: "Only the last process (grep)." },
      {
        ko: "앞쪽 프로세스 그룹(작업)에 속한 cat 과 grep 모두에게 전달된다.",
        en: "Both cat and grep in the foreground process group receive it.",
      },
      {
        ko: "대화형 셸(bash)만 받고 자식에게는 가지 않는다.",
        en: "Only the interactive shell receives it.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "터미널의 Ctrl+C(SIGINT), Ctrl+Z(SIGTSTP) 같은 특수 키는 한 프로세스가 아니라 제어 터미널의 앞쪽 프로세스 그룹 전체에 전달됩니다.",
      en: "Terminal signal keys such as Ctrl+C (SIGINT) and Ctrl+Z (SIGTSTP) are delivered to the entire foreground process group.",
    },
  },
  {
    prompt: {
      ko: "작업 제어가 꺼진 일반 셸 스크립트에서 sleep 10 & 으로 띄운 작업에 kill -INT 를 보냈는데 종료되지 않았습니다. 이유는?",
      en: "In a normal non-interactive script (job control off), sending kill -INT to sleep 10 & fails to stop it. Why?",
    },
    choices: [
      {
        ko: "sleep 명령은 SIGINT 를 처리기로 잡아 무시하도록 구현되었기 때문이다.",
        en: "sleep installs a custom SIGINT handler.",
      },
      {
        ko: "작업 제어가 꺼진 셸에서 & 로 띄운 작업은 SIGINT 와 SIGQUIT 가 기본 무시(SIG_IGN)로 설정되기 때문이다.",
        en: "Without job control, shells set SIGINT and SIGQUIT to SIG_IGN for background & jobs.",
      },
      {
        ko: "kill -INT 는 앞쪽 작업에만 보낼 수 있고 뒤쪽 작업에는 EPERM 이 나기 때문이다.",
        en: "kill -INT returns EPERM for background jobs.",
      },
      {
        ko: "스크립트 안에서는 SIGKILL 외의 시그널이 막히기 때문이다.",
        en: "All signals except SIGKILL are blocked in scripts.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "비대화형 셸에서 & 로 띄운 작업은 SigIgn 에 SIGINT 와 SIGQUIT 가 켜집니다. set -m 으로 작업 제어를 켜거나 SIGTERM 을 보내야 종료됩니다.",
      en: "Non-interactive background jobs inherit SIG_IGN for SIGINT and SIGQUIT; enable set -m or send SIGTERM instead.",
    },
  },
  {
    prompt: {
      ko: "ps -o pid,stat,cmd 출력에서 STAT 이 T 인 프로세스를 다시 실행시키려고 bg %1 이나 fg %1 을 입력하면 셸이 보내는 시그널은?",
      en: "When a process shows STAT T in ps, which signal does the shell send when you run bg %1 or fg %1?",
    },
    choices: [
      { ko: "SIGHUP", en: "SIGHUP" },
      { ko: "SIGCONT", en: "SIGCONT" },
      { ko: "SIGTSTP", en: "SIGTSTP" },
      { ko: "SIGUSR1", en: "SIGUSR1" },
    ],
    answer: 1,
    explanation: {
      ko: "T 상태는 SIGSTOP 이나 SIGTSTP 로 멈춘 상태이며, bg/fg 는 SIGCONT(18) 를 보내 실행을 재개합니다.",
      en: "State T means stopped by SIGSTOP/SIGTSTP; bg and fg send SIGCONT (18) to resume execution.",
    },
  },
  {
    prompt: {
      ko: "대화형 셸에서 띄운 백그라운드 작업이 터미널 창을 닫아도 SIGHUP 을 받아 종료되지 않게 작업 목록에서 떼어 내는 내장 명령은?",
      en: "Which shell built-in removes a background job from an interactive shell's table so closing the terminal does not send it SIGHUP?",
    },
    choices: [
      { ko: "jobs", en: "jobs" },
      { ko: "disown", en: "disown" },
      { ko: "wait", en: "wait" },
      { ko: "trap", en: "trap" },
    ],
    answer: 1,
    explanation: {
      ko: "대화형 셸은 SIGHUP 을 받으면 작업 목록의 모든 작업에 SIGHUP 을 전파합니다. disown 으로 작업 목록에서 빼면 전파 대상에서 제외됩니다.",
      en: "An interactive shell forwards SIGHUP to all jobs in its job table on hangup; disown removes a job from that table.",
    },
  },
];
