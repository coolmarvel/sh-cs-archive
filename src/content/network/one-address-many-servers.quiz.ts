// "주소 하나 뒤에 서버 여럿" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ONE_ADDRESS_MANY_SERVERS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "서버를 하나에서 셋으로 늘렸는데 새 서버 둘에는 아무도 오지 않는다. 까닭은?",
      en: "A site went from one server to three, but nobody comes to the two new ones. Why?",
    },
    choices: [
      {
        ko: "새 서버의 표가 아직 비어 있어서",
        en: "The tables of the new servers are still empty.",
      },
      {
        ko: "한 손님은 연결을 하나만 열 수 있어서",
        en: "A customer can open only one connection.",
      },
      {
        ko: "손님이 아는 주소가 여전히 첫 서버의 것 하나라서",
        en: "Customers still know only one address, that of the first server.",
      },
      {
        ko: "서버가 셋이면 모두 같은 포트를 쓸 수 없어서",
        en: "Three servers cannot all use the same port.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "연결은 손님이 아는 주소로 옵니다. 그 주소를 부하 분산 장비가 맡고, 온 연결을 뒤의 서버들에게 나눠 주어야 새 서버도 일합니다.",
      en: "Connections come to the address customers know. A load balancer has to take that address and hand the connections to the servers behind it, or the new ones stay idle.",
    },
  },
  {
    prompt: {
      ko: "새 연결을 s1, s2, s3 의 차례로 맡기는 장비가 있다. 포트 40001 은 s1, 40002 는 s2 가 맡았다. 40001 이 이어서 보낸 조각은 어디로 가나?",
      en: "A balancer gives new connections to s1, s2, s3 in turn. Port 40001 went to s1 and 40002 to s2. Where does the next segment from 40001 go?",
    },
    choices: [
      {
        ko: "s1. 이미 표에 적힌 연결이라서",
        en: "To s1, because the connection is already in the table.",
      },
      {
        ko: "s3. 다음 차례라서",
        en: "To s3, because it is next in turn.",
      },
      {
        ko: "셋 가운데 지금 가장 한가한 서버",
        en: "To whichever of the three is least busy now.",
      },
      {
        ko: "셋 모두. 먼저 답한 서버의 답을 쓴다.",
        en: "To all three, and the first answer is used.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "차례는 새 연결에만 씁니다. 연결의 기록은 s1 에만 있으므로, 뒤따르는 조각이 다른 서버로 가면 거절당합니다.",
      en: "Turns are used only for new connections. Only s1 has a record of this one, so a later segment would be refused by any other server.",
    },
  },
  {
    prompt: {
      ko: "새 연결을 서버 셋에 차례로 맡기는 장비가 있다. 다른 손님이 없을 때 한 손님이 연결 여섯을 새로 열면 어떻게 나뉘나?",
      en: "A balancer gives new connections to three servers in turn. One customer opens six new connections while nobody else does. How are they shared?",
    },
    choices: [
      {
        ko: "한 사람의 것이라 여섯이 모두 한 서버로 간다.",
        en: "They belong to one person, so all six go to one server.",
      },
      {
        ko: "첫 연결만 받고 나머지 다섯은 거절한다.",
        en: "The first is accepted and the other five are refused.",
      },
      {
        ko: "여섯이 저마다 세 서버에 모두 열린다.",
        en: "Each of the six is opened on all three servers.",
      },
      {
        ko: "서버마다 둘씩 나뉜다.",
        en: "Two go to each server.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "이 장비가 나누는 단위는 사람이 아니라 연결입니다. 포트가 다르면 다른 연결이라 저마다 새로 고릅니다.",
      en: "What this balancer shares out is connections, not people. A different port is a different connection, so a server is picked for each.",
    },
  },
  {
    prompt: {
      ko: "장비는 15분 동안 말이 없는 연결을 아무에게도 알리지 않고 표에서 지운다. 연결을 연 채 20분을 쉬었다가 조각을 보내면?",
      en: "A balancer removes a connection from its table after 15 minutes of silence, without telling anyone. You leave one open, rest for 20 minutes and then send a segment. What happens?",
    },
    choices: [
      {
        ko: "서버가 연결을 기억하고 있으므로 그대로 이어진다.",
        en: "The server still remembers the connection, so it simply carries on.",
      },
      {
        ko: "장비가 모르는 연결이라 넘기지 않는다.",
        en: "The balancer does not know the connection and does not pass the segment on.",
      },
      {
        ko: "장비가 서버 셋에게 물어 맡았던 서버를 찾는다.",
        en: "The balancer asks the three servers which one had it.",
      },
      {
        ko: "쉬는 동안 손님이 끊겼다는 알림을 이미 받았다.",
        en: "The customer was already told during the rest that it had been cut.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "줄이 지워진 것은 손님도 서버도 모릅니다. 실험에서는 장비가 RST 로 답했고, 답 없이 버리는 장비도 있습니다. 오래 쉬는 연결은 15분보다 짧은 간격으로 확인 조각을 보내 줄을 지켜야 합니다.",
      en: "Neither the customer nor the server is told that the row is gone. In the experiment the balancer answered with an RST, and some devices drop the segment without a word. A connection that rests for long has to send a probe more often than every 15 minutes.",
    },
  },
];
