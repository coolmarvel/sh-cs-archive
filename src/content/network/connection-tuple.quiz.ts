// "연결을 가르는 네 값" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const CONNECTION_TUPLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "한 PC 의 브라우저가 같은 서버의 443번으로 연결을 둘 열었다. 두 연결에서 다른 값은?",
      en: "A browser opens two connections from one PC to port 443 of the same server. Which value differs?",
    },
    choices: [
      { ko: "서버의 주소", en: "The server address" },
      { ko: "서버의 포트", en: "The server port" },
      { ko: "PC 의 주소", en: "The PC address" },
      { ko: "PC 의 포트", en: "The PC port" },
    ],
    answer: 3,
    explanation: {
      ko: "주소 둘과 서버 포트가 모두 같으니 남은 값인 PC 의 포트가 달라야 한다. 운영체제가 연결마다 다른 임시 포트를 준다.",
      en: "Both addresses and the server port are the same, so the PC port must differ. The OS gives each connection its own ephemeral port.",
    },
  },
  {
    prompt: {
      ko: "서버에 203.0.113.7:50000 과의 연결이 있다. 192.0.2.10:50000 이 보낸 데이터 조각이 같은 서버 포트로 왔는데 맞는 연결이 없다. 이 조각은?",
      en: "A server has a connection with 203.0.113.7:50000. A data segment from 192.0.2.10:50000 comes to the same server port, and no connection matches. What happens to it?",
    },
    choices: [
      {
        ko: "포트가 같으니 203.0.113.7 의 소켓이 받는다",
        en: "The socket of 203.0.113.7 takes it, as the port matches",
      },
      {
        ko: "그 연결의 것이 아니다. 주소가 달라 받지 않는다",
        en: "It is not part of that connection, since the address differs",
      },
      { ko: "듣는 소켓이 데이터를 읽는다", en: "The listening socket reads the data" },
      { ko: "두 소켓이 나눠 받는다", en: "Both sockets get a share" },
    ],
    answer: 1,
    explanation: {
      ko: "네 값 가운데 하나만 달라도 다른 연결이다. 듣는 소켓이 받는 것은 새로 연결하려는 SYN 이지 데이터가 아니다.",
      en: "One different value out of four makes it another connection. A listening socket takes new requests, SYN, not data.",
    },
  },
  {
    prompt: {
      ko: '"포트가 65,536개뿐이니 서버 하나는 손님을 그만큼만 받을 수 있다"는 말은?',
      en: '"There are only 65,536 ports, so a server can have no more guests than that." Is this right?',
    },
    choices: [
      {
        ko: "맞다. 손님마다 서버 포트를 하나씩 쓴다",
        en: "Yes, each guest uses one port of the server",
      },
      { ko: "맞다. 1024개를 뺀 만큼이다", en: "Yes, minus the first 1024" },
      {
        ko: "틀리다. 서버는 한 포트만 쓰고 상대의 주소와 포트로 가른다",
        en: "No, the server uses one port and tells guests apart by their address and port",
      },
      {
        ko: "틀리다. 손님이 많으면 서버가 새 포트로 옮긴다",
        en: "No, the server moves to new ports when there are many guests",
      },
    ],
    answer: 2,
    explanation: {
      ko: "연결마다 서버 쪽 주소와 포트는 같고 상대만 다르다. 실제 한도는 메모리와 파일 디스크립터 같은 자원이다.",
      en: "The server side is the same for every connection and only the peer differs. The real limits are resources such as memory and file descriptors.",
    },
  },
];
