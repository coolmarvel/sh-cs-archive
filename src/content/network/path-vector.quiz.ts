// "네트워크 사이의 길: BGP 와 번호 목록" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PATH_VECTOR_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "64503 이 이웃에게서 `64505 64504` 라는 길을 받아 쓰고 있다. 64501 에게 알릴 때 적는 목록은?",
      en: "64503 received the path `64505 64504` from a neighbor and uses it. Which list does it send to 64501?",
    },
    choices: [
      { ko: "`64505 64504 64503`", en: "`64505 64504 64503`" },
      { ko: "`64503 64505 64504`", en: "`64503 64505 64504`" },
      { ko: "`64505 64504`", en: "`64505 64504`" },
      { ko: "`64501 64503 64505 64504`", en: "`64501 64503 64505 64504`" },
    ],
    answer: 1,
    explanation: {
      ko: "전하는 쪽이 제 번호를 맨 앞에 붙입니다. 그래서 왼쪽 끝이 바로 옆 이웃, 오른쪽 끝이 주소의 주인입니다.",
      en: "Whoever passes it on puts its own number in front. So the left end is the neighbor next door and the right end the owner of the block.",
    },
  },
  {
    prompt: {
      ko: "64510 이 이웃에게서 `64501 64510 64504` 라는 길을 받았다. 64510 은?",
      en: "64510 receives the path `64501 64510 64504` from a neighbor. What does it do?",
    },
    choices: [
      { ko: "제 번호를 빼고 적어 둔다", en: "It removes its own number and keeps the rest" },
      {
        ko: "번호가 셋이니 예비로 적어 둔다",
        en: "It keeps it as a spare, since it has three numbers",
      },
      {
        ko: "앞에 제 번호를 붙여 이웃에게 알린다",
        en: "It adds its number in front and tells its neighbors",
      },
      { ko: "저를 거쳐 온 소식이니 버린다", en: "It drops the news, which came through itself" },
    ],
    answer: 3,
    explanation: {
      ko: "제 번호가 있다는 것은 그 길이 저를 지난다는 뜻입니다. 믿었다가는 패킷이 저에게 되돌아옵니다.",
      en: "Its own number means that the path runs through it. Packets sent that way would come back to itself.",
    },
  },
  {
    prompt: {
      ko: "번호가 둘인 길과 셋인 길이 있고, 먼저 보는 다른 조건은 모두 같다. 옳은 것은?",
      en: "One path has two numbers and another has three, and everything checked before that is equal. What is true?",
    },
    choices: [
      {
        ko: "둘인 길을 고르지만, 지나는 라우터까지 더 적다는 보장은 없다",
        en: "The one with two is chosen, but it need not pass fewer routers",
      },
      {
        ko: "둘인 길을 고르고, 지나는 라우터도 반드시 더 적다",
        en: "The one with two is chosen, and it always passes fewer routers",
      },
      {
        ko: "셋인 길을 고르고, 둘인 길은 버린다",
        en: "The one with three is chosen and the other thrown away",
      },
      {
        ko: "두 길에 패킷을 반씩 나누어 보낸다",
        en: "Packets are split evenly between the two",
      },
    ],
    answer: 0,
    explanation: {
      ko: "번호 하나가 네트워크 하나입니다. 그 안에 라우터가 한 대일 수도, 열 대일 수도 있는데 목록에는 적혀 오지 않습니다.",
      en: "One number is one network. It may have one router inside or ten, and the list does not say.",
    },
  },
  {
    prompt: {
      ko: "회사와 회사 사이에서 링크 상태 방식을 그대로 쓰기 어려운 까닭은?",
      en: "Why is link state hard to use as it is between companies?",
    },
    choices: [
      {
        ko: "회사 사이의 선은 너무 길어서",
        en: "The links between companies are too long",
      },
      {
        ko: "회사마다 주소가 달라서",
        en: "Every company has different addresses",
      },
      {
        ko: "저마다 고르는 기준이 달라, 같은 지도로도 답이 서로 맞지 않을 수 있어서",
        en: "Each chooses by its own criteria, so the answers may not fit together even on the same map",
      },
      {
        ko: "BGP 는 TCP 를 쓰기 때문에",
        en: "BGP uses TCP",
      },
    ],
    answer: 2,
    explanation: {
      ko: "링크 상태는 모두가 같은 지도를 같은 방법으로 셈할 때 맴돌지 않습니다. 경로 벡터는 고른 결과와 지나온 번호를 알리므로 기준이 저마다 달라도 됩니다.",
      en: "Link state avoids circles when everyone counts the same map the same way. Path vector announces the result with the numbers passed, so the criteria may differ.",
    },
  },
];
