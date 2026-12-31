// "받는 주소를 고쳐 넘기기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const REWRITING_THE_DESTINATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "받는 주소만 고쳐 넘기는 장비가 있다. 이것을 받은 서버의 접속 기록에는 누구의 주소가 남나?",
      en: "A balancer rewrites only the destination. Whose address ends up in the access log of the server that receives the segment?",
    },
    choices: [
      {
        ko: "손님의 주소",
        en: "The customer's",
      },
      {
        ko: "장비가 뒤쪽에서 쓰는 주소",
        en: "The one the balancer uses on the servers' side",
      },
      {
        ko: "손님이 부른 주소 203.0.113.10",
        en: "203.0.113.10, the one the customer called",
      },
      {
        ko: "서버 자신의 주소",
        en: "The server's own",
      },
    ],
    answer: 0,
    explanation: {
      ko: "보낸 주소는 건드리지 않았으므로 그대로입니다. 보낸 쪽까지 고치는 장비라면 장비의 주소가 남습니다.",
      en: "The source was not touched, so it is unchanged. If the balancer rewrote the source too, the balancer's address would be there.",
    },
  },
  {
    prompt: {
      ko: "장비는 받는 주소만 고친다. 그런데 서버의 기본 경로가 장비가 아닌 다른 라우터다. 손님이 연결을 열면 어떻게 되나?",
      en: "The balancer rewrites only the destination, but the server's default route leads to another router. What happens when a customer opens a connection?",
    },
    choices: [
      {
        ko: "첫 조각이 서버에 닿지 못해 답이 없다.",
        en: "The first segment never reaches the server, so no answer comes.",
      },
      {
        ko: "다른 라우터가 보낸 주소를 되돌려 주어 잘 열린다.",
        en: "The other router puts the source back, and it opens fine.",
      },
      {
        ko: "답이 부른 적 없는 주소에서 와서 손님이 거절한다.",
        en: "The answer comes from an address the customer never called, and the customer refuses it.",
      },
      {
        ko: "열리기는 하지만 조각마다 다른 서버로 간다.",
        en: "It opens, but each segment goes to a different server.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "고친 것을 되돌릴 수 있는 것은 고친 장비뿐입니다. 답이 비켜 가면 보낸 주소가 서버의 것 그대로라, 손님에게는 모르는 연결입니다.",
      en: "Only the machine that rewrote the address can put it back. If the answer goes around it, the source is still the server's own, and to the customer that is an unknown connection.",
    },
  },
  {
    prompt: {
      ko: "받는 주소만 고치는 장비 뒤에 서버들이 있다. 밖에서는 잘 되는데, 서버와 같은 망에 있는 PC 가 같은 주소를 부르면 열리지 않는다. 까닭은?",
      en: "Servers sit behind a balancer that rewrites only the destination. It works from outside, but a PC on the servers' own network cannot open a connection to the same address. Why?",
    },
    choices: [
      {
        ko: "같은 망에서는 그 주소를 쓸 수 없어서",
        en: "That address cannot be used from the same network.",
      },
      {
        ko: "장비가 안에서 온 연결은 표에 적지 않아서",
        en: "The balancer does not note connections that come from inside.",
      },
      {
        ko: "PC 의 포트가 서버의 포트와 겹쳐서",
        en: "The port of the PC clashes with the port of the server.",
      },
      {
        ko: "서버가 옆자리의 PC 에게 장비를 거치지 않고 답해서",
        en: "The server answers the PC next to it directly, not through the balancer.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "보낸 주소가 같은 망의 것이면 서버는 라우터 없이 곧장 답합니다. 장비가 되돌릴 틈이 없어 PC 는 모르는 상대의 답으로 보고 거절합니다.",
      en: "If the source is on the same network, the server answers directly without any router. The balancer gets no chance to put the address back, and the PC refuses an answer from a stranger.",
    },
  },
  {
    prompt: {
      ko: "장비가 보낸 주소까지 제 것으로 고치게 했다. 새로 생기는 문제는?",
      en: "The balancer is told to put its own address in the source too. What new problem does this bring?",
    },
    choices: [
      {
        ko: "서버의 기본 경로를 모두 장비로 바꾸어야 한다.",
        en: "The default route of every server must be changed to the balancer.",
      },
      {
        ko: "서버가 보기에는 모두 장비가 보낸 것이라, 손님을 구별하지 못한다.",
        en: "To the servers everything seems to come from the balancer, so they cannot tell customers apart.",
      },
      {
        ko: "답이 장비를 지나지 않아 표에 남지 않는다.",
        en: "Answers no longer pass the balancer, so nothing is noted.",
      },
      {
        ko: "손님이 부른 주소와 다른 주소에서 답이 온다.",
        en: "Answers come from an address other than the one the customer called.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "답이 반드시 장비로 돌아오게 하는 대신, 손님의 주소를 잃습니다. 서버의 기본 경로는 오히려 어디로 나가도 됩니다.",
      en: "Answers are now sure to return to the balancer, but the customer's address is lost. The default route of the servers, on the other hand, may now lead anywhere.",
    },
  },
];
