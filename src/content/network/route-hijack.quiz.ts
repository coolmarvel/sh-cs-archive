// "남의 주소를 알리면: 경로 가로채기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ROUTE_HIJACK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "주인과 다른 네트워크가 똑같은 203.0.113.0/24 를 알린다. 모두 번호 수만으로 고른다면 속는 곳은?",
      en: "The owner and another network both announce exactly 203.0.113.0/24. If everyone chooses by the count of numbers alone, who is fooled?",
    },
    choices: [
      { ko: "소식을 받은 모든 네트워크", en: "Every network that hears the news" },
      { ko: "주인과 바로 이어진 네트워크", en: "The networks directly connected to the owner" },
      {
        ko: "거짓으로 알린 쪽까지의 번호가 주인까지보다 적은 네트워크",
        en: "Networks with fewer numbers to the false announcer than to the owner",
      },
      { ko: "아무 데도 없다", en: "None" },
    ],
    answer: 2,
    explanation: {
      ko: "같은 주소면 여느 때처럼 견주어 짧은 쪽을 고릅니다. 그래서 어느 쪽에 가까운지에 따라 인터넷이 둘로 갈립니다.",
      en: "For the same block, paths are compared as usual and the shorter one wins. The internet is split by which side is closer.",
    },
  },
  {
    prompt: {
      ko: "주인은 198.51.100.0/24 를 알리고 있다. 남이 그 안의 198.51.100.0/25 를 알렸고, 어느 네트워크가 둘 다 받았다. 198.51.100.7 로 가는 패킷은?",
      en: "The owner announces 198.51.100.0/24. Someone else announces 198.51.100.0/25, a part of it, and a network receives both. Where do its packets for 198.51.100.7 go?",
    },
    choices: [
      { ko: "남이 알린 /25 쪽으로 간다", en: "To the /25 that the other one announced" },
      { ko: "번호가 적은 쪽으로 간다", en: "To whichever has fewer numbers" },
      { ko: "먼저 배운 /24 쪽으로 간다", en: "To the /24, which was learned first" },
      { ko: "두 쪽으로 나뉘어 간다", en: "To both, split between them" },
    ],
    answer: 0,
    explanation: {
      ko: "길이가 다르면 서로 다른 목적지라 번호를 견주지 않습니다. 표에는 둘 다 들어가고, 패킷은 더 자세한 줄을 따릅니다.",
      en: "Blocks of different lengths are different destinations, so no numbers are compared. Both enter the table, and packets follow the more specific row.",
    },
  },
  {
    prompt: {
      ko: "확인표에 203.0.113.0/24, 주인 64504, 길이 24 까지라고 적혀 있다. 확인을 통과하는(valid) 소식은?",
      en: "The signed table says 203.0.113.0/24, owner 64504, longest length 24. Which news passes as valid?",
    },
    choices: [
      { ko: "203.0.113.0/25, 번호 `64504`", en: "203.0.113.0/25 with `64504`" },
      { ko: "203.0.113.0/24, 번호 `64504 64505`", en: "203.0.113.0/24 with `64504 64505`" },
      { ko: "203.0.113.0/25, 번호 `64505`", en: "203.0.113.0/25 with `64505`" },
      { ko: "203.0.113.0/24, 번호 `64505 64504`", en: "203.0.113.0/24 with `64505 64504`" },
    ],
    answer: 3,
    explanation: {
      ko: "보는 것은 맨 오른쪽 번호와 길이입니다. 64505 가 끝 번호를 지어냈더라도 통과한다는 것이 이 방법의 빈틈입니다.",
      en: "Only the rightmost number and the length are checked. That it passes even if 64505 made up the last number is the gap in this method.",
    },
  },
  {
    prompt: {
      ko: "주인은 /24 하나만 알리는데, 확인표의 길이를 넉넉하게 28 까지로 적어 두었다. 무엇이 위험한가?",
      en: "The owner announces a single /24 but signs a longest length of 28 to be generous. What is the danger?",
    },
    choices: [
      {
        ko: "주인이 알리는 /24 가 어긋난 소식이 되어 버려진다",
        en: "The owner's own /24 becomes invalid and is dropped",
      },
      {
        ko: "남이 끝 번호를 지어내 더 자세한 조각을 알려도 통과한다",
        en: "Someone can forge the last number, announce a smaller piece, and pass",
      },
      {
        ko: "확인표가 커져 라우터가 느려진다",
        en: "The table grows and slows routers down",
      },
      {
        ko: "위험하지 않다. 넉넉할수록 안전하다",
        en: "None. The more generous, the safer",
      },
    ],
    answer: 1,
    explanation: {
      ko: "주인이 알리지 않는 조각이라 겨룰 상대도 없고, 더 자세하니 받은 곳은 모두 속습니다. 실제로 알리는 길이만 적어야 합니다.",
      en: "The owner does not announce those pieces, so nothing competes, and being more specific they fool everyone who hears them. Sign only the lengths really announced.",
    },
  },
];
