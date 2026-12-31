// "쓰러진 서버를 알아채고 빼기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const TAKING_A_SERVER_OUT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "장비가 1초마다 서버를 살피고, 세 번 연달아 놓치면 뺀다. 실패한 연결을 다시 보내지는 않는다. 서버 하나가 방금 쓰러졌다. 새 손님은?",
      en: "A balancer checks its servers every second and takes one out after three misses in a row. It does not retry failed connections. A server has just gone down. What about new customers?",
    },
    choices: [
      {
        ko: "곧바로 모두 멀쩡한 서버로만 간다",
        en: "From now on they all go to healthy servers only.",
      },
      {
        ko: "빠질 때까지 몇 초는 쓰러진 서버로도 간다",
        en: "For a few seconds, until it is out, some still go to the broken one.",
      },
      {
        ko: "장비가 알아챌 때까지 모두 기다린다",
        en: "They all wait until the balancer notices.",
      },
      {
        ko: "쓰러진 서버가 다른 서버로 넘겨준다",
        en: "The broken server passes them on to another one.",
      },
    ],
    answer: 1,
    explanation: {
      ko: "장비는 살펴보고 나서야 압니다. 실험에서는 프로그램만 꺼졌을 때 15명, 컴퓨터가 통째로 꺼졌을 때 35명이 그사이에 실패했습니다.",
      en: "It knows only after checking. In the experiment 15 customers failed in the meantime when only the program was gone, and 35 when the whole computer was off.",
    },
  },
  {
    prompt: {
      ko: "서버의 앱이 고장 나 무엇을 물어도 500 을 답한다. 장비는 연결이 되는지만 살핀다. 어떻게 되나?",
      en: "The app on a server is broken and answers 500 to everything. The balancer checks only whether a connection opens. What happens?",
    },
    choices: [
      {
        ko: "세 번 만에 그 서버를 뺀다",
        en: "The server is taken out after three checks.",
      },
      {
        ko: "모든 서버를 한꺼번에 뺀다",
        en: "All servers are taken out at once.",
      },
      {
        ko: "손님에게 500 대신 503 을 준다",
        en: "Customers get a 503 instead of a 500.",
      },
      {
        ko: "멀쩡하다고 여겨 손님을 계속 보낸다",
        en: "It looks healthy, so customers keep being sent there.",
      },
    ],
    answer: 3,
    explanation: {
      ko: "연결은 잘 되니 놓친 것이 없습니다. 손님처럼 물어보고 답의 상태 코드까지 봐야 이 고장을 알아챕니다.",
      en: "Connections open fine, so nothing is missed. Only a check that asks like a customer and reads the status code notices this fault.",
    },
  },
  {
    prompt: {
      ko: "서버 셋이 데이터베이스 하나를 함께 쓴다. 살피는 물음에 서버가 데이터베이스까지 확인하고 답하게 했다. 데이터베이스가 멈추면?",
      en: "Three servers share one database, and each tests the database before answering a health check. The database stops. What happens?",
    },
    choices: [
      {
        ko: "셋이 모두 빠져 손님을 맡을 서버가 없어진다",
        en: "All three are taken out, and no server is left for customers.",
      },
      {
        ko: "장비가 데이터베이스를 다시 켠다",
        en: "The balancer starts the database again.",
      },
      {
        ko: "가장 바쁜 서버 하나만 빠진다",
        en: "Only the busiest server is taken out.",
      },
      {
        ko: "서버는 멀쩡하니 아무 일도 없다",
        en: "Nothing, since the servers themselves are fine.",
      },
    ],
    answer: 0,
    explanation: {
      ko: "셋이 같은 까닭으로 한꺼번에 놓칩니다. 서버를 빼도 나아질 것이 없는 고장이라면 살피는 물음에 넣지 않는 편이 낫습니다.",
      en: "All three miss for the same reason at the same time. A fault that taking a server out cannot cure is better left out of the check.",
    },
  },
  {
    prompt: {
      ko: "서버 하나를 새 판으로 바꾸려고 끈다. 손님이 하나도 끊기지 않게 하려면 어떤 순서가 맞나?",
      en: "You want to switch off one server to install a new version without cutting anyone off. Which order is right?",
    },
    choices: [
      {
        ko: "서버를 끄고, 장비가 세 번 놓치기를 기다린다",
        en: "Switch it off, then wait until the balancer has missed three checks.",
      },
      {
        ko: "열린 연결을 모두 끊고, 새 손님을 막은 다음 끈다",
        en: "Cut all open connections, keep new customers away, then switch it off.",
      },
      {
        ko: "새 손님을 막고, 열린 연결이 끝나기를 기다렸다가 끈다",
        en: "Keep new customers away, wait for open connections to finish, then switch it off.",
      },
      {
        ko: "새 손님을 막자마자 끈다",
        en: "Keep new customers away and switch it off at once.",
      },
    ],
    answer: 2,
    explanation: {
      ko: "새 손님을 막으면 그 서버의 연결은 줄기만 합니다. 0 이 된 다음에 끄면 받다가 끊기는 손님이 없습니다.",
      en: "Once new customers are kept away, the connections on that server only go down. Switch it off at zero, and nobody is cut halfway.",
    },
  },
];
