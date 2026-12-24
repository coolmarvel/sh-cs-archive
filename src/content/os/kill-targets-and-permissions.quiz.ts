// "kill: 누구에게, 어떤 권한으로 보내나" 확인 퀴즈 (OS-007)
import type { QuizQuestion } from "@/lib/quiz";

export const KILL_TARGETS_AND_PERMISSIONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PGID 가 200 인 프로세스 그룹(부모 200, 자식 201, 202) 전체에 SIGTERM 을 한 번에 보내는 알맞은 명령은?",
      en: "Which command sends SIGTERM at once to every process in process group PGID 200 (PIDs 200, 201, and 202)?",
    },
    choices: [
      { ko: "kill -TERM 200", en: "kill -TERM 200" },
      { ko: "kill -TERM -- -200", en: "kill -TERM -- -200" },
      { ko: "kill -0 200", en: "kill -0 200" },
      { ko: "kill -TERM -1", en: "kill -TERM -1" },
    ],
    answer: 1,
    explanation: {
      ko: "kill(2) 에 -1 보다 작은 음수(-200)를 넘기면 프로세스 그룹 200 전체에 시그널이 전달됩니다. -- 는 -200 이 옵션으로 해석되지 않게 막아 줍니다.",
      en: "Passing a negative PID less than -1 (-200) targets the entire process group 200; -- prevents -200 from being parsed as an option.",
    },
  },
  {
    prompt: {
      ko: "스크립트에서 kill -0 4321 을 실행했을 때 시그널은 어떤 일을 하나요?",
      en: "What does running kill -0 4321 do in a shell script?",
    },
    choices: [
      { ko: "PID 4321 을 즉시 강제 종료한다.", en: "It forcefully terminates PID 4321." },
      {
        ko: "실제 시그널은 보내지 않고 PID 4321 의 존재 여부(ESRCH)와 보낼 권한(EPERM)만 확인한다.",
        en: "It sends no signal and only checks whether PID 4321 exists (ESRCH) and is permitted (EPERM).",
      },
      {
        ko: "PID 4321 의 종료 상태를 0 으로 초기화한다.",
        en: "It resets PID 4321's exit status to 0.",
      },
      { ko: "PID 4321 을 백그라운드로 옮긴다.", en: "It moves PID 4321 to the background." },
    ],
    answer: 1,
    explanation: {
      ko: "kill(2) 에서 시그널 번호 0 은 아무 시그널도 보내지 않고 오류 검사(존재 여부와 권한)만 수행합니다.",
      en: "Signal 0 in kill(2) delivers no signal and performs only existence and permission checks.",
    },
  },
  {
    prompt: {
      ko: "리눅스에서 일반 사용자가 kill(-1, SIGTERM) 을 호출했을 때 제외되는 대상은?",
      en: "On Linux, which processes are excluded when calling kill(-1, SIGTERM)?",
    },
    choices: [
      { ko: "PID 1 과 호출자 자신", en: "PID 1 and the calling process itself" },
      { ko: "자식 프로세스만 제외된다.", en: "Only child processes are excluded." },
      { ko: "제외 없이 모든 프로세스가 받는다.", en: "No processes are excluded." },
      { ko: "현재 프로세스 그룹만 제외된다.", en: "Only the current process group is excluded." },
    ],
    answer: 0,
    explanation: {
      ko: "리눅스 kill(2) 에서 pid == -1 은 권한이 있는 모든 프로세스에 보내되 PID 1 과 호출자 자신은 제외합니다.",
      en: "On Linux, kill(-1, sig) signals all permitted processes except PID 1 and the caller itself.",
    },
  },
  {
    prompt: {
      ko: "CAP_KILL 특권이 없는 일반 사용자 sh 가 다른 사용자 alice 소유의 프로세스에 예외적으로 보낼 수 있는 시그널과 조건은?",
      en: "Without CAP_KILL, under what exception can user sh send a signal to a process owned by another user alice?",
    },
    choices: [
      {
        ko: "같은 디렉터리에 있으면 SIGTERM 을 보낼 수 있다.",
        en: "SIGTERM if both share the same working directory.",
      },
      {
        ko: "같은 세션(SID)에 속해 있으면 SIGCONT 를 보낼 수 있다.",
        en: "SIGCONT if both belong to the same session (SID).",
      },
      {
        ko: "같은 그룹에 속해 있으면 SIGKILL 을 보낼 수 있다.",
        en: "SIGKILL if both share the same group.",
      },
      {
        ko: "UID 가 다르면 어떤 시그널도 절대 보낼 수 없다.",
        en: "No signal is ever allowed across different UIDs.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "kill(2) 는 CAP_KILL 도 없고 UID 도 다르더라도, SIGCONT 하나만은 보내는 쪽과 받는 쪽이 같은 세션에 있으면 허용합니다.",
      en: "Per kill(2), SIGCONT is uniquely allowed across different UIDs when sender and target share the same session.",
    },
  },
];
