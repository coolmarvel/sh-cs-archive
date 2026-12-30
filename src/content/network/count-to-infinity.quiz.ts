// "끊긴 길이 되살아나는 소문: 무한까지 세기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const COUNT_TO_INFINITY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "B 에 붙은 네트워크가 끊겨 B 가 제 표에 16 이라고 적었다. 이 소식을 알리기 전에 A 가 '거기까지 거리 2' 라고 말했고, B 는 이 말을 믿었다. B 가 속은 까닭은?",
      en: "A network attached to B is cut off, and B writes 16 in its table. Before B can say so, A tells it 'I reach that network at distance 2', and B believes it. Why is B fooled?",
    },
    choices: [
      {
        ko: "A 가 거짓말을 하도록 설정되어 있어서",
        en: "A was configured to lie",
      },
      {
        ko: "A 의 길이 B 를 지난다는 것이 그 말에 적혀 있지 않아서",
        en: "Nothing in the message says that the way of A runs through B",
      },
      { ko: "2 가 1 보다 커서", en: "2 is larger than 1" },
      { ko: "B 가 끊긴 것을 아직 몰라서", en: "B does not know about the cut yet" },
    ],
    answer: 1,
    explanation: {
      ko: "B 는 끊긴 것을 이미 알고 16 이라고 적었습니다. A 도 아는 대로 말했을 뿐입니다. 거리만 오가니 그 길이 어디를 지나는지 둘 다 확인할 수 없습니다.",
      en: "B already knew about the cut and had written 16, and A only said what it believed. With nothing but distances exchanged, neither can check where the way leads.",
    },
  },
  {
    prompt: {
      ko: "RIP 의 16 을 64 로 바꾸면 어떻게 되나?",
      en: "What would change if RIP used 64 instead of 16?",
    },
    choices: [
      {
        ko: "소문이 더 빨리 멈춘다",
        en: "Rumors would stop sooner",
      },
      { ko: "소문이 아예 생기지 않는다", en: "Rumors would never start" },
      {
        ko: "아무것도 달라지지 않는다",
        en: "Nothing",
      },
      {
        ko: "더 먼 곳까지 갈 수 있지만, 소문이 멈추는 데 더 오래 걸린다",
        en: "Farther places could be reached, but a rumor would take longer to stop",
      },
    ],
    answer: 3,
    explanation: {
      ko: "세는 끝이 멀어지니 더 오래 셉니다. 갈 수 있는 거리와 빨리 멈추는 것 가운데 하나를 내주어야 해서, 그 사이의 수를 골랐습니다.",
      en: "With the end farther away, the counting goes on longer. Reach and a quick stop pull in opposite directions, so a number in between was chosen.",
    },
  },
  {
    prompt: {
      ko: "B 와 C 는 라우터 A 의 서로 다른 선에 이어져 있다. A 는 10.9.0.0/24 로 가는 길을 B 에게서 배웠다. 스플릿 호라이즌을 켠 A 가 둘에게 보내는 알림은?",
      en: "B and C are on different links of router A. A learned its way to 10.9.0.0/24 from B and uses split horizon. What do its updates to the two say?",
    },
    choices: [
      {
        ko: "B 에게는 이 줄을 빼고, C 에게는 넣어 보낸다",
        en: "The row is left out for B and included for C",
      },
      {
        ko: "B 에게는 넣고, C 에게는 빼고 보낸다",
        en: "The row is included for B and left out for C",
      },
      { ko: "둘 모두에게 빼고 보낸다", en: "The row is left out for both" },
      { ko: "둘 모두에게 16 이라고 보낸다", en: "Both are told 16" },
    ],
    answer: 0,
    explanation: {
      ko: "숨기는 상대는 그 길을 가르쳐 준 이웃뿐입니다. 그래서 A, C, B 를 도는 소문은 이 규칙으로 막히지 않습니다.",
      en: "The row is hidden only from the neighbor it was learned from. That is why a rumor going around through A, C and B gets past this rule.",
    },
  },
  {
    prompt: {
      ko: "세 라우터가 고리를 이루어 도는 소문까지 뿌리부터 없애는 방법은?",
      en: "Which change removes the root of rumors, even those going around three routers?",
    },
    choices: [
      { ko: "30초 알림을 5초로 줄인다", en: "Sending updates every 5 seconds instead of 30" },
      {
        ko: "거리를 라우터 수 대신 걸리는 시간으로 잰다",
        en: "Measuring distance in travel time instead of routers",
      },
      {
        ko: "지나온 곳을 모두 적어 보내고, 제 이름이 있으면 버린다",
        en: "Writing down every place passed, and dropping news that carries one's own name",
      },
      { ko: "패킷의 TTL 을 크게 한다", en: "Giving packets a larger TTL" },
    ],
    answer: 2,
    explanation: {
      ko: "속는 뿌리는 그 길이 저를 지나는지 모르는 것입니다. 지나온 곳이 적혀 있으면 바로 알 수 있습니다. 자주 알리는 것은 멈추는 때를 앞당길 뿐입니다.",
      en: "Routers are fooled because they cannot see that the way runs through them. A list of the places passed shows it at once. Faster updates only bring the end forward.",
    },
  },
];
