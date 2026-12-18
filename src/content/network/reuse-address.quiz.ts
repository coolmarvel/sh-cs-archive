// "SO_REUSEADDR: 다시 켜기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const REUSE_ADDRESS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버를 껐다 바로 켜니 Address already in use 가 나는데 ss -tlnp 에는 아무 줄도 없다. 8080번을 잡고 있는 것은?",
      en: "You restart a server right away and get Address already in use, yet ss -tlnp shows no line. What is holding port 8080?",
    },
    choices: [
      {
        ko: "꺼지지 않은 옛 서버의 듣는 소켓",
        en: "The listening socket of the old server, still running",
      },
      { ko: "방화벽", en: "A firewall" },
      { ko: "손님의 임시 포트", en: "The ephemeral port of a guest" },
      {
        ko: "서버가 먼저 닫아 TIME-WAIT 로 남은 연결",
        en: "Connections the server closed first, left in TIME-WAIT",
      },
    ],
    answer: 3,
    explanation: {
      ko: "-l 은 듣는 소켓만 보여 주니 TIME-WAIT 는 나오지 않는다. ss -tan state time-wait 로 보면 나온다.",
      en: "-l shows only listening sockets, so TIME-WAIT is not there. It appears with ss -tan state time-wait.",
    },
  },
  {
    prompt: {
      ko: "옛 서버는 SO_REUSEADDR 를 끈 채 열었고 새 서버만 켰다. 8080번에 TIME-WAIT 가 남아 있을 때 리눅스에서 새 서버는?",
      en: "The old server was opened with SO_REUSEADDR off, and only the new one turns it on. On Linux, with a TIME-WAIT left on port 8080, the new server:",
    },
    choices: [
      { ko: "바로 들어간다", en: "Gets in right away" },
      { ko: "들어가지만 연결을 받지 못한다", en: "Gets in, but receives no connections" },
      { ko: "실패한다. 양쪽이 모두 켜야 한다", en: "Fails, since both sides must have it on" },
      { ko: "TIME-WAIT 를 지우고 들어간다", en: "Deletes the TIME-WAIT and gets in" },
    ],
    answer: 2,
    explanation: {
      ko: "연결 소켓은 듣는 소켓의 설정을 물려받는다. 옛 서버가 끈 채 열었으니 남은 연결도 꺼져 있고, 검사를 통과하지 못한다.",
      en: "A connected socket inherits the setting of its listening socket. The old server had it off, so the leftover connection has it off too, and the check fails.",
    },
  },
  {
    prompt: {
      ko: "리눅스에서 두 서버가 모두 SO_REUSEADDR 를 켜고 같은 0.0.0.0:8080 에서 동시에 들으려 한다. 결과는?",
      en: "On Linux, two servers both turn on SO_REUSEADDR and try to listen on the same 0.0.0.0:8080 at the same time. What happens?",
    },
    choices: [
      { ko: "둘째 서버의 bind 가 실패한다", en: "The bind of the second server fails" },
      { ko: "연결을 번갈아 받는다", en: "They take turns accepting connections" },
      { ko: "첫 서버가 밀려난다", en: "The first server is pushed out" },
      {
        ko: "둘 다 열리고 어느 쪽이 받을지 정해지지 않는다",
        en: "Both open, and it is undefined which one receives",
      },
    ],
    answer: 0,
    explanation: {
      ko: "듣는 소켓이 있으면 이 설정으로도 같은 자리에 못 앉는다. 어느 쪽이 받을지 정해지지 않는 것은 윈도우의 SO_REUSEADDR 이다.",
      en: "With a socket listening there, the option does not help. Both opening with undefined results is how SO_REUSEADDR behaves on Windows.",
    },
  },
];
