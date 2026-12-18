// "듣는 소켓과 연결 소켓" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const LISTENING_SOCKET_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "8080번에서 듣는 서버에 손님 다섯이 연결되어 있고 모두 accept() 했다. 서버에는 8080번 소켓이 몇 개 있을까?",
      en: "A server listens on port 8080, with five guests connected and accepted. How many sockets on port 8080 does it have?",
    },
    choices: [
      { ko: "1", en: "1" },
      { ko: "5", en: "5" },
      { ko: "6", en: "6" },
      { ko: "10", en: "10" },
    ],
    answer: 2,
    explanation: {
      ko: "듣는 소켓 하나에 연결 소켓 다섯을 더해 여섯이다. 여섯 모두 서버 쪽 포트는 8080 이다.",
      en: "One listening socket plus five connected sockets makes six. All six have 8080 as their port on the server side.",
    },
  },
  {
    prompt: {
      ko: "accept() 가 돌려준 소켓을 닫으면?",
      en: "What happens when you close the socket returned by accept()?",
    },
    choices: [
      { ko: "그 손님과의 연결만 끝난다", en: "Only the connection with that guest ends" },
      { ko: "서버가 더는 연결을 받지 못한다", en: "The server can no longer take connections" },
      { ko: "다른 손님의 연결도 끊긴다", en: "The other guests are cut off too" },
      {
        ko: "포트 8080 이 비어 다른 서버가 쓸 수 있다",
        en: "Port 8080 becomes free for another server",
      },
    ],
    answer: 0,
    explanation: {
      ko: "연결 소켓은 듣는 소켓과 따로다. 하나를 닫아도 듣는 소켓과 다른 연결 소켓은 그대로다.",
      en: "A connected socket is separate from the listening socket. Closing one leaves the listening socket and the others untouched.",
    },
  },
  {
    prompt: {
      ko: "서버가 바빠서 1초 동안 accept() 를 부르지 못했다. 그동안 연결한 손님은?",
      en: "A busy server does not call accept() for a second. What about a guest who connects in the meantime?",
    },
    choices: [
      { ko: "바로 거절된다", en: "Is refused right away" },
      { ko: "연결은 맺어지고 줄에서 기다린다", en: "Is connected, and waits in line" },
      { ko: "임시 포트로 옮겨진다", en: "Is moved to an ephemeral port" },
      {
        ko: "accept() 를 부를 때까지 SYN 만 되풀이한다",
        en: "Keeps sending SYN until accept() is called",
      },
    ],
    answer: 1,
    explanation: {
      ko: "연결을 맺는 일은 운영체제가 한다. accept() 는 맺어진 연결을 꺼내는 호출이라, 그 전까지 연결은 듣는 소켓 앞에 줄을 선다.",
      en: "The operating system sets up the connection. accept() only takes out a finished one, so until then it waits in line at the listening socket.",
    },
  },
];
