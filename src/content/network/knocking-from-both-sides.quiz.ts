// "양쪽에서 함께 두드리기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const KNOCKING_FROM_BOTH_SIDES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A 와 B 가 저마다 공유기 뒤에 있다. 두 공유기는 안에서 먼저 말을 건 상대만 들여보낸다. B 는 가만히 있고 A 만 B 의 바깥 주소로 계속 보내면 어떻게 되나?",
      en: "A and B are each behind a router that lets in only those someone inside has talked to first. B does nothing, and only A keeps sending to B's outside address. What happens?",
    },
    choices: [
      {
        ko: "몇 번 버려진 뒤에는 B 의 공유기가 A 를 기억해 들여보낸다",
        en: "After a few drops, B's router remembers A and lets it in",
      },
      {
        ko: "첫 패킷만 들어가고 나머지는 버려진다",
        en: "Only the first gets in, the rest are dropped",
      },
      {
        ko: "몇 번을 보내도 B 의 공유기가 버린다",
        en: "B's router drops them all, however many there are",
      },
      {
        ko: "A 의 공유기가 B 의 공유기 표에 A 를 적어 준다",
        en: "A's router writes A into the table of B's router",
      },
    ],
    answer: 2,
    explanation: {
      ko: "B 의 공유기가 들여보낼 상대는 B 가 말을 걸 때에만 늘어납니다. A 가 밖에서 아무리 두드려도 A 는 거기에 적히지 않습니다.",
      en: "B's router lets in someone new only after B has talked to them. No amount of knocking from outside puts A on that list.",
    },
  },
  {
    prompt: {
      ko: "양쪽에서 두드릴 때, A 가 보낸 첫 패킷이 B 의 공유기에서 버려졌다. 이 패킷이 한 일은?",
      en: "Both sides are knocking, and A's first packet was dropped at B's router. What did that packet achieve?",
    },
    choices: [
      {
        ko: "A 의 공유기 표에 B 를 적어, B 가 보낸 것이 들어올 수 있게 했다",
        en: "It put B into the table of A's router, so what B sends can get in",
      },
      {
        ko: "B 의 공유기 표에 A 를 적어, 다음 것이 들어갈 수 있게 했다",
        en: "It put A into the table of B's router, so the next one can get in",
      },
      { ko: "B 에게 A 가 두드린다는 것을 알렸다", en: "It told B that A was knocking" },
      { ko: "아무 일도 하지 못했다", en: "Nothing at all" },
    ],
    answer: 0,
    explanation: {
      ko: "패킷은 나가는 길에 제 공유기의 표에 줄을 남깁니다. 그래서 그다음에 온 B 의 패킷이 답으로 여겨져 들어옵니다.",
      en: "On its way out, a packet leaves a row in the table of its own router. That is why the next packet from B is taken for an answer and gets in.",
    },
  },
  {
    prompt: {
      ko: "서버 S 의 소개로 A 와 B 사이에 길이 열렸다. 그 뒤 두 사람의 목소리는 어디로 지나가나?",
      en: "Server S introduced A and B, and the path between them is open. Which way does their voice go from now on?",
    },
    choices: [
      { ko: "S 가 받아서 상대에게 건네준다", en: "S receives it and hands it to the other" },
      { ko: "A 의 것만 S 를 지난다", en: "Only what A says passes through S" },
      { ko: "S 가 1초마다 허락한 만큼만 지나간다", en: "As much as S allows each second" },
      {
        ko: "S 를 거치지 않고 두 공유기 사이로 곧장",
        en: "Directly between the two routers, without S",
      },
    ],
    answer: 3,
    explanation: {
      ko: "S 는 서로의 주소를 알려 주는 일만 합니다. 통화를 받아 건네주는 서버는 따로 있고, 곧장 가는 길이 열리지 않을 때 씁니다.",
      en: "S only tells each the other's address. A server that receives and hands over the call is something else, for when no direct path opens.",
    },
  },
  {
    prompt: {
      ko: "A 와 B 가 같은 공유기 뒤에 있다. S 가 알려 준 바깥 주소로 서로 두드렸는데 하나도 오지 않는다. 무엇을 해 보면 되나?",
      en: "A and B are behind the same router. They knock on the outside addresses S told them, and nothing arrives. What should they try?",
    },
    choices: [
      { ko: "더 빠르게, 더 여러 번 두드린다", en: "Knock faster and more often" },
      { ko: "서로의 안쪽 주소로도 두드린다", en: "Knock on each other's inside address as well" },
      {
        ko: "S 에게 한 번 더 물어 새 바깥 주소를 받는다",
        en: "Ask S again for a new outside address",
      },
      { ko: "받는 포트를 80 으로 바꾼다", en: "Change the receiving port to 80" },
    ],
    answer: 1,
    explanation: {
      ko: "바깥 주소로 나갔다가 되돌아오는 일(헤어핀)을 해 주지 않는 공유기입니다. 같은 집이면 안쪽 주소로 곧장 닿습니다.",
      en: "This router does not send packets back in once they are addressed to its outside address (hairpinning). Inside the same home, the inside address works directly.",
    },
  },
];
