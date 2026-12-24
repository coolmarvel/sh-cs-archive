// "시그널 처리기, async-signal-safety, fork/exec 상속" 확인 퀴즈 (OS-007)
import type { QuizQuestion } from "@/lib/quiz";

export const SIGNAL_HANDLERS_AND_SAFETY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "시그널 처리기 함수 안에서 printf 나 malloc 을 직접 부르지 말고 volatile sig_atomic_t 깃발만 바꾸도록 권하는 이유는?",
      en: "Why should a signal handler flip a volatile sig_atomic_t flag instead of calling printf or malloc directly?",
    },
    choices: [
      {
        ko: "시그널 처리기 안에서는 파일 출력을 커널이 EPERM 으로 막기 때문이다.",
        en: "The kernel blocks output with EPERM inside handlers.",
      },
      {
        ko: "주 흐름이 printf 나 malloc 내부 잠금을 쥔 순간 비동기로 끼어들어 교착이나 버퍼 손상이 날 수 있기 때문이다.",
        en: "A signal can interrupt main code mid-lock inside printf or malloc, causing deadlock or buffer corruption.",
      },
      {
        ko: "처리기 안에서 printf 를 부르면 SIGKILL 이 발생하기 때문이다.",
        en: "Calling printf in a handler raises SIGKILL.",
      },
      {
        ko: "처리기는 정적 변수에 접근할 수 없기 때문이다.",
        en: "Handlers cannot access static variables.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "printf 와 malloc 은 async-signal-safe 함수가 아닙니다. 주 흐름이 같은 잠금을 쥔 채 처리기로 넘어가면 교착되므로, 처리기는 깃발 표시나 self-pipe 쓰기만 하고 정리는 주 흐름에서 합니다.",
      en: "printf and malloc are not async-signal-safe. Re-entering their internal locks from an asynchronous handler can deadlock, so handlers should only set a flag or write a self-pipe.",
    },
  },
  {
    prompt: {
      ko: "프로세스가 sigprocmask 로 표준 시그널 SIGUSR1 을 차단(block)한 상태에서 SIGUSR1 이 3번 도착했습니다. 차단을 풀면 처리기는 몇 번 실행되나요?",
      en: "A process blocks standard signal SIGUSR1 with sigprocmask, and SIGUSR1 arrives 3 times. How many times does the handler run after unblocking?",
    },
    choices: [
      {
        ko: "0번 (차단 중 온 시그널은 모두 버려진다)",
        en: "0 times (blocked signals are discarded)",
      },
      {
        ko: "1번 (표준 시그널은 대기 비트가 1개라 여러 번 와도 1건으로 합쳐진다)",
        en: "1 time (standard signals coalesce into a single pending bit)",
      },
      {
        ko: "3번 (도착한 순서대로 3번 모두 실행된다)",
        en: "3 times (all three are queued and delivered)",
      },
      { ko: "무한 반복된다.", en: "It repeats indefinitely." },
    ],
    answer: 1,
    explanation: {
      ko: "차단된 표준 시그널(1~31번)은 버려지지 않고 SigPnd 에 1비트만 켜집니다. 그래서 3번 보내도 차단을 풀 때 처리기가 딱 1번만 실행됩니다.",
      en: "Blocked standard signals set a single pending bit rather than queuing, so 3 sends coalesce into 1 delivery upon unblocking.",
    },
  },
  {
    prompt: {
      ko: "부모 프로세스가 SIGUSR1 은 처리기로 잡기(catch), SIGUSR2 는 무시(SIG_IGN)로 설정한 뒤 fork 하고 자식이 execve 로 새 프로그램을 실행했습니다. execve 직후 자식의 설정은?",
      en: "A parent catches SIGUSR1 and ignores SIGUSR2 (SIG_IGN), then forks and the child calls execve. What are the child's dispositions right after execve?",
    },
    choices: [
      {
        ko: "SIGUSR1 과 SIGUSR2 모두 그대로 유지된다.",
        en: "Both SIGUSR1 and SIGUSR2 stay unchanged.",
      },
      {
        ko: "SIGUSR1 과 SIGUSR2 모두 기본 동작으로 돌아간다.",
        en: "Both SIGUSR1 and SIGUSR2 reset to default.",
      },
      {
        ko: "잡던 SIGUSR1 은 기본 동작으로 돌아가고, 무시하던 SIGUSR2 는 무시한 채 남는다.",
        en: "Caught SIGUSR1 resets to default, while ignored SIGUSR2 stays ignored.",
      },
      {
        ko: "SIGUSR1 은 무시로, SIGUSR2 는 잡기로 바뀐다.",
        en: "SIGUSR1 becomes ignored and SIGUSR2 becomes caught.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "execve 는 메모리를 새 프로그램으로 교체하므로 옛 처리기 주소가 사라져 잡던 시그널은 기본 동작으로 돌아가고, 무시 설정은 그대로 유지됩니다.",
      en: "Because execve replaces process memory, old handler code is gone so caught signals reset to default, whereas ignored dispositions survive.",
    },
  },
  {
    prompt: {
      ko: "/proc/PID/status 의 SigIgn 이 0000000000000006 일 때, 무시되고 있는 시그널은 무엇인가요?",
      en: "In /proc/PID/status, SigIgn is 0000000000000006. Which signals are ignored?",
    },
    choices: [
      { ko: "6번 SIGABRT 하나", en: "Only signal 6 (SIGABRT)" },
      { ko: "2번 SIGINT 와 3번 SIGQUIT", en: "Signal 2 (SIGINT) and signal 3 (SIGQUIT)" },
      { ko: "1번 SIGHUP 과 2번 SIGINT", en: "Signal 1 (SIGHUP) and signal 2 (SIGINT)" },
      { ko: "9번 SIGKILL 과 15번 SIGTERM", en: "Signal 9 (SIGKILL) and signal 15 (SIGTERM)" },
    ],
    answer: 1,
    explanation: {
      ko: "시그널 N 은 오른쪽부터 N 번째 비트(1 << (N - 1))입니다. 16진수 0x6 은 2진수 0110 이므로 2번째 비트(SIGINT, 0x2)와 3번째 비트(SIGQUIT, 0x4)가 켜져 있습니다.",
      en: "Signal N occupies bit N from the right (1 << (N - 1)). Hex 0x6 is binary 0110: bit 2 (SIGINT, 0x2) and bit 3 (SIGQUIT, 0x4).",
    },
  },
];
