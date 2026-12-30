// "이웃의 말만 듣고 배우기: 거리 벡터" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const DISTANCE_VECTOR_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "이웃 B 가 '10.4.0.0/24 까지 거리 5' 라고 알려 왔다. 처음 듣는 목적지다. 라우터 A 는 무엇을 적나?",
      en: "Neighbor B says 10.4.0.0/24 is at distance 5. Router A has never heard of this destination. What does it write?",
    },
    choices: [
      { ko: "거리 5, 다음 홉 B", en: "Distance 5, next hop B" },
      { ko: "거리 1, 다음 홉 B", en: "Distance 1, next hop B" },
      { ko: "거리 6, 다음 홉 B", en: "Distance 6, next hop B" },
      {
        ko: "거리 6, 다음 홉은 목적지에 붙은 라우터",
        en: "Distance 6, with the router next to the destination as the next hop",
      },
    ],
    answer: 2,
    explanation: {
      ko: "들은 거리에 B 까지의 1을 더합니다. 목적지에 어느 라우터가 붙어 있는지는 듣지 못했으니, 다음 홉은 말해 준 B 입니다.",
      en: "It adds the 1 it takes to reach B. Nobody said which router is next to the destination, so the next hop is B, who spoke.",
    },
  },
  {
    prompt: {
      ko: "A 는 E 를 거쳐 거리 2 로 가고 있다. E 가 이제 거리 9 라고 알려 왔고, 다른 이웃은 아직 말이 없다. A 는?",
      en: "A reaches a destination through E at distance 2. Now E says the distance is 9, and no other neighbor has spoken yet. What does A do?",
    },
    choices: [
      { ko: "거리를 10 으로 고친다", en: "It changes the distance to 10" },
      { ko: "더 머니까 듣지 않고 2 로 둔다", en: "It ignores the longer distance and keeps 2" },
      { ko: "줄을 바로 지운다", en: "It deletes the row at once" },
      { ko: "180초를 기다렸다가 고친다", en: "It waits 180 seconds before changing anything" },
    ],
    answer: 0,
    explanation: {
      ko: "지금 쓰는 이웃의 말은 나빠져도 받아들입니다. 다른 이웃이 10 보다 짧은 길을 알려 오면 그때 갈아탑니다.",
      en: "Word from the neighbor in use is accepted even if it is worse. If another neighbor offers something shorter than 10, A switches then.",
    },
  },
  {
    prompt: {
      ko: "RIP 의 처음 값에서, 이웃의 알림 하나가 가다 사라졌다. 다음 알림은 제때 왔다. 그 이웃에게서 배운 줄은?",
      en: "With the default values of RIP, one update from a neighbor is lost on the way and the next arrives on time. What happens to the rows learned from it?",
    },
    choices: [
      { ko: "30초가 지나자 지워진다", en: "They are deleted after 30 seconds" },
      { ko: "거리가 16 이 된다", en: "Their distance becomes 16" },
      { ko: "거리가 1 늘어난다", en: "Their distance grows by 1" },
      { ko: "아무 일도 없다", en: "Nothing" },
    ],
    answer: 3,
    explanation: {
      ko: "180초 동안 아무 말이 없어야 포기합니다. 한 번 빠지면 60초쯤 조용할 뿐이라, 다음 알림을 들으면 시계가 0 으로 돌아갑니다.",
      en: "It takes 180 silent seconds to give up. One missed update means about 60 seconds of silence, and the next one sets the clock back to 0.",
    },
  },
  {
    prompt: {
      ko: "거리 벡터로 배운 라우터 A 의 표만 보고 알 수 있는 것은?",
      en: "Router A learned its table through distance vector. What can you tell from that table alone?",
    },
    choices: [
      { ko: "목적지까지 지나는 라우터의 차례", en: "The routers on the way, in order" },
      { ko: "목적지까지의 거리와 다음 홉", en: "The distance and the next hop" },
      { ko: "가는 길에 있는 선들의 빠르기", en: "How fast the links on the way are" },
      { ko: "목적지에서 돌아오는 길", en: "The way back from the destination" },
    ],
    answer: 1,
    explanation: {
      ko: "들은 것이 거리뿐이라 이웃 너머의 모습은 모릅니다. 그래도 라우터마다 제 다음 홉으로 넘기면 패킷은 목적지까지 이어집니다.",
      en: "Distances are all it heard, so what lies beyond the neighbor is unknown. Packets still arrive, as each router hands them to its own next hop.",
    },
  },
];
