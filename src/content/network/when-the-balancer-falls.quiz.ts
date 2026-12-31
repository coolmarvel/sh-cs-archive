// "분산 장비가 쓰러지면" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WHEN_THE_BALANCER_FALLS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "일하던 분산 장비가 쓰러지고 예비가 주소를 바로 이어받았다. 새 연결은 되는데 열려 있던 연결은 모두 끊겼다. 까닭은?",
      en: "The working balancer fails and the spare takes over its address at once. New connections work, but every open one is lost. Why?",
    },
    choices: [
      {
        ko: "서버들이 새 장비의 주소를 몰라서",
        en: "The servers do not know the address of the new balancer.",
      },
      {
        ko: "예비의 표에 그 연결을 어느 서버가 맡았는지 적혀 있지 않아서",
        en: "The spare's table does not say which server had those connections.",
      },
      {
        ko: "손님의 주소가 바뀌어서",
        en: "The customers' addresses changed.",
      },
      {
        ko: "새 연결이 옛 연결의 자리를 빼앗아서",
        en: "New connections took the place of the old ones.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "주소는 옮겨 왔지만 표는 쓰러진 장비에 있었습니다. 표에 없는 연결의 조각은 거절합니다.",
      en: "The address moved over, but the table was in the balancer that failed. A segment of a connection that is not in the table gets refused.",
    },
  },
  {
    prompt: {
      ko: "장비 둘이 표를 베끼게 해 두었다. 장비가 바뀌자 오래된 연결은 이어졌는데 방금 연 연결은 끊겼다. 까닭은?",
      en: "Two balancers copy their table. When one takes over from the other, old connections carry on but one that was just opened is lost. Why?",
    },
    choices: [
      {
        ko: "방금 연 연결은 포트 번호가 커서",
        en: "A connection just opened has a higher port number.",
      },
      {
        ko: "예비가 새 연결만 골라 거절해서",
        en: "The spare refuses new connections on purpose.",
      },
      {
        ko: "서버가 방금 연 연결을 먼저 닫아서",
        en: "The server closes new connections first.",
      },
      {
        ko: "베끼는 일이 조금 늦어 예비의 표에 아직 없어서",
        en: "Copying lags a little behind, so the row was not in the spare's table yet.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "연결마다 바로 알리면 짐이 크므로, 조각이 몇 개 오간 연결을 모아서 알립니다. 그 사이에 쓰러지면 놓칩니다.",
      en: "Telling the spare about every connection at once would cost too much, so rows are sent in batches, after a few segments. A failure in between loses them.",
    },
  },
  {
    prompt: {
      ko: "장비 둘이 함께 일하며, 같은 서버 목록에서 같은 셈으로 고른다. 하나가 쓰러져 그쪽 연결이 다른 장비로 왔다. 이어지려면 무엇이 더 있어야 하나?",
      en: "Two balancers work side by side and pick from the same list of servers by the same sum. One fails and its connections arrive at the other. What else is needed for them to carry on?",
    },
    choices: [
      {
        ko: "시작을 보지 못한 연결의 조각도 받아 주는 설정",
        en: "A setting that accepts segments of connections whose start it did not see",
      },
      {
        ko: "손님이 새 포트로 다시 보내는 일",
        en: "The customer sending again from a new port",
      },
      {
        ko: "서버마다 하나씩의 장비",
        en: "One balancer for each server",
      },
      {
        ko: "장비와 서버 사이의 암호",
        en: "Encryption between the balancer and the servers",
      },
    ],
    answer: 0,
    explanation: {
      ko: "셈이 같아도 모르는 연결이라고 거절해 버리면 소용이 없습니다. 받아서 셈하면 같은 서버가 나와 이어집니다.",
      en: "The same sum is of no use if the balancer refuses the segment as unknown. If it accepts it and does the sum, the same server comes out and the connection carries on.",
    },
  },
  {
    prompt: {
      ko: "손님의 연결을 제가 받아 요청을 읽는 장비가 있다. 이 장비가 쓰러질 때 표 한 줄을 베껴 두는 것으로 모자란 까닭은?",
      en: "A balancer takes customers' connections itself and reads the requests. Why is a copied row in a table not enough when it fails?",
    },
    choices: [
      {
        ko: "이런 장비는 표를 쓰지 않아서",
        en: "Such a balancer has no table at all.",
      },
      {
        ko: "서버가 손님에게 곧장 답하고 있어서",
        en: "The servers are answering the customer directly.",
      },
      {
        ko: "손님의 연결이 장비에서 끝나, 순서 번호와 암호의 열쇠까지 있어야 이어받을 수 있어서",
        en: "The customer's connection ends at the balancer, so taking over needs its sequence numbers and encryption keys too.",
      },
      {
        ko: "요청마다 손님의 주소가 바뀌어서",
        en: "The customer's address changes with every request.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "연결의 한쪽 끝이 그 장비였으므로 끝의 기억이 함께 사라집니다. 그래서 끊긴다고 보고 손님이 다시 열게 준비합니다.",
      en: "That balancer was one end of the connection, and what that end remembered is gone with it. So expect a break and be ready to connect again.",
    },
  },
];
