// "연결은 양쪽의 기록" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TCP_CONNECTION_STATE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "TCP 에서 두 컴퓨터가 '연결돼 있다'는 말의 뜻은?",
      en: "In TCP, what does it mean that two computers are connected?",
    },
    choices: [
      {
        ko: "둘 사이에 전용 회선이 잡혀 있다",
        en: "A dedicated line has been set up between them",
      },
      {
        ko: "양쪽이 서로 맞는 기록을 하나씩 들고 있다",
        en: "Each side holds a record, and the two records agree",
      },
      {
        ko: "가운데 라우터들이 두 컴퓨터를 기억하고 있다",
        en: "The routers in between remember the two computers",
      },
      { ko: "케이블이 끊어지지 않았다", en: "The cable has not been broken" },
    ],
    answer: 1,
    explanation: {
      ko: "연결은 양쪽이 각자 든 기록(TCB)이다. 사이의 길에서는 IP 패킷이 하나씩 따로 오갈 뿐이고, 보통 라우터는 연결을 모른다. 케이블을 잠깐 뽑아도 기록이 남아 있으면 연결은 이어진다.",
      en: "A connection is the record (TCB) each side holds. On the road between them, IP packets just travel one by one, and ordinary routers know nothing about the connection. Unplug the cable for a moment and the connection goes on, because the records are still there.",
    },
  },
  {
    prompt: {
      ko: "서버의 80번 포트에 손님 천 명이 동시에 연결했다. 연결이 섞이지 않는 까닭은?",
      en: "A thousand clients are connected to port 80 of one server at once. Why do the connections not get mixed up?",
    },
    choices: [
      {
        ko: "손님마다 서버 포트를 하나씩 새로 준다",
        en: "Each client gets a new server port of its own",
      },
      {
        ko: "서버가 손님을 한 명씩 차례로 처리한다",
        en: "The server handles the clients one after another",
      },
      { ko: "손님의 이름을 데이터에 적어 보낸다", en: "Clients write their names in the data" },
      {
        ko: "연결은 양 끝의 주소와 포트 네 값으로 구별한다",
        en: "A connection is told apart by four values: both addresses and both ports",
      },
    ],
    answer: 3,
    explanation: {
      ko: "서버 쪽 주소와 포트는 모두 같지만 손님 쪽 주소나 포트가 다르다. 네 값을 함께 보면 겹치는 연결이 없다. 서버의 포트는 천 개의 연결에서 모두 80 이다.",
      en: "The server's address and port are the same for all, but the client's address or port differs. Taken together, no two sets of four values are equal. The server's port is 80 in all thousand connections.",
    },
  },
  {
    prompt: {
      ko: "상대 서버가 갑자기 꺼졌다가 켜졌다. 클라이언트는 그 뒤로 아무것도 보내지 않고 듣기만 한다. 클라이언트의 연결은?",
      en: "The peer server suddenly goes down and comes back. From then on the client sends nothing and only listens. What about the client's connection?",
    },
    choices: [
      { ko: "계속 ESTABLISHED 로 보인다", en: "It keeps showing as ESTABLISHED" },
      { ko: "바로 RST 를 받고 닫힌다", en: "It gets an RST at once and closes" },
      { ko: "바로 CLOSE-WAIT 가 된다", en: "It goes to CLOSE-WAIT at once" },
      {
        ko: "서버가 켜지면서 연결을 되살린다",
        en: "The server restores the connection when it comes back",
      },
    ],
    answer: 0,
    explanation: {
      ko: "서버는 연결을 기억하지 못하니 먼저 알려 줄 수 없고, 클라이언트는 자기 기록만 본다. 클라이언트가 데이터를 보내야 서버가 모르는 연결이라고 RST 로 답한다. CLOSE-WAIT 는 상대의 FIN 을 받았을 때다. 이런 연결을 찾으려고 킵얼라이브를 쓴다.",
      en: "The server does not remember the connection, so it cannot say anything first, and the client sees only its own record. Only when the client sends data does the server answer RST: unknown connection. CLOSE-WAIT needs a FIN from the peer. Keep-alives exist to find connections like this.",
    },
  },
];
