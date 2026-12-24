// "시그널: 비동기 알림과 기본 동작, 잡을 수 없는 예외" 확인 퀴즈 (OS-007)
import type { QuizQuestion } from "@/lib/quiz";

export const LINUX_SIGNALS_AND_DEFAULTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "리눅스에서 프로세스가 처리기로 잡을 수도, 막을 수도, 무시할 수도 없는 시그널 두 개는?",
      en: "Which two Linux signals cannot be caught, blocked, or ignored by a process?",
    },
    choices: [
      { ko: "SIGTERM 과 SIGINT", en: "SIGTERM and SIGINT" },
      { ko: "SIGKILL 과 SIGSTOP", en: "SIGKILL and SIGSTOP" },
      { ko: "SIGKILL 과 SIGTSTP", en: "SIGKILL and SIGTSTP" },
      { ko: "SIGHUP 과 SIGQUIT", en: "SIGHUP and SIGQUIT" },
    ],
    answer: 1,
    explanation: {
      ko: "signal(7) 규칙에 따라 SIGKILL 과 SIGSTOP 은 잡기, 막기, 무시가 모두 불가능하며 sigaction 으로 변경하려 하면 EINVAL 이 반환됩니다. Ctrl+Z 가 보내는 SIGTSTP 는 잡을 수 있는 별개 시그널입니다.",
      en: "Per signal(7), SIGKILL and SIGSTOP cannot be caught, blocked, or ignored, and sigaction returns EINVAL. SIGTSTP (from Ctrl+Z) is catchable.",
    },
  },
  {
    prompt: {
      ko: "ps 에서 상태가 Z(좀비, defunct)인 프로세스에 kill -9 를 보냈는데도 표에서 사라지지 않습니다. 이유는?",
      en: "You send kill -9 to a process in state Z (zombie, defunct), yet it stays in ps. Why?",
    },
    choices: [
      {
        ko: "좀비가 SIGKILL 처리기를 등록해 막았기 때문이다.",
        en: "The zombie installed a SIGKILL handler.",
      },
      {
        ko: "좀비는 이미 종료된 프로세스라 시그널로 지울 수 없고, 부모의 wait 나 입양 후 거두기로만 사라진다.",
        en: "A zombie has already exited, so signals cannot remove it; only reaping by its parent or init/subreaper clears it.",
      },
      {
        ko: "kill -9 는 일반 사용자 권한으로 좀비에 보낼 수 없기 때문이다.",
        en: "Unprivileged users cannot send kill -9 to zombies.",
      },
      {
        ko: "SIGSTOP 을 먼저 보낸 뒤 SIGKILL 을 보내야 하기 때문이다.",
        en: "You must send SIGSTOP before SIGKILL.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "좀비는 실행이 끝난 뒤 종료 상태만 커널 표에 남은 상태입니다. 부모가 wait 를 부르거나, 부모가 끝나 init 이나 subreaper 가 넘겨받아 거두어야 사라집니다.",
      en: "A zombie has already terminated and only holds its exit status in the process table until reaped via wait.",
    },
  },
  {
    prompt: {
      ko: "bash 스크립트에서 trap 'echo caught' KILL 을 실행했더니 오류 없이 종료 코드 0 이 나왔습니다. 이어서 이 셸에 kill -9 를 보내면 어떻게 되나요?",
      en: "In a bash script, trap 'echo caught' KILL exits with status 0. What happens next when kill -9 is sent to that shell?",
    },
    choices: [
      { ko: "caught 를 출력하고 정상 종료한다.", en: "It prints caught and exits normally." },
      {
        ko: "커널 SigCgt 에 9번 처리기가 걸리지 않아 caught 출력 없이 즉시 종료(137)된다.",
        en: "Bit 9 is never set in kernel SigCgt, so it terminates immediately (137) without printing caught.",
      },
      { ko: "kill -9 가 EINVAL 오류를 내고 무시된다.", en: "kill -9 fails with EINVAL." },
      { ko: "셸이 T 상태로 멈춘다.", en: "The shell stops in state T." },
    ],
    answer: 1,
    explanation: {
      ko: "bash 의 trap ... KILL 은 오류를 내지 않지만 커널이 SIGKILL 처리기를 허용하지 않으므로 SigCgt 9번 비트는 0 으로 남고 kill -9 에 즉시 끝납니다.",
      en: "Although bash accepts trap ... KILL silently, the kernel forbids catching SIGKILL, leaving bit 9 unset in SigCgt.",
    },
  },
  {
    prompt: {
      ko: "프로세스가 디스크나 NFS 응답을 기다리며 ps 상태 D(깨울 수 없는 잠)에 빠져 있을 때 kill -9 를 보내면 어떻게 되나요?",
      en: "What happens if you send kill -9 to a process stuck in ps state D (uninterruptible sleep) waiting on disk or NFS?",
    },
    choices: [
      {
        ko: "기다리던 커널 입출력이 끝난 뒤에야 SIGKILL 이 처리되어 종료된다.",
        en: "SIGKILL stays pending and terminates the process only after the kernel I/O returns.",
      },
      {
        ko: "D 상태에서는 SIGKILL 이 영구 삭제되어 입출력이 끝나도 계속 살아 있다.",
        en: "SIGKILL is permanently discarded in D state.",
      },
      { ko: "커널이 즉시 패닉에 빠진다.", en: "The kernel panics immediately." },
      { ko: "프로세스가 자동으로 R 상태로 바뀐다.", en: "The process immediately switches to R." },
    ],
    answer: 0,
    explanation: {
      ko: "D 상태는 커널 안에서 깨울 수 없는 잠에 든 상태이므로 시그널이 바로 실행되지 못하고 대기하다가 해당 커널 작업이 돌아온 직후 종료됩니다.",
      en: "In uninterruptible sleep (D), signals cannot interrupt the kernel wait; the pending SIGKILL takes effect as soon as the kernel operation finishes.",
    },
  },
];
