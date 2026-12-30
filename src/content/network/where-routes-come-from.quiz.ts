// "라우팅 표의 줄은 누가 적나" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WHERE_ROUTES_COME_FROM_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "10.9.0.0/24 로 가는 길을 OSPF(우선값 110, 비용 20)와 RIP(우선값 120, 거리 2)가 함께 알려 왔다. 표에 들어가는 것은?",
      en: "OSPF (preference 110, cost 20) and RIP (preference 120, distance 2) both report a way to 10.9.0.0/24. Which one gets into the table?",
    },
    choices: [
      { ko: "RIP 의 길. 2 가 20 보다 가깝다", en: "The one from RIP, because 2 is closer than 20" },
      {
        ko: "OSPF 의 길. 우선값이 작다",
        en: "The one from OSPF, because its preference is smaller",
      },
      { ko: "먼저 들은 길", en: "Whichever was heard first" },
      { ko: "둘 다 들어가 번갈아 쓰인다", en: "Both, used in turn" },
    ],
    answer: 1,
    explanation: {
      ko: "RIP 의 2 는 라우터 수이고 OSPF 의 20 은 선마다 매긴 비용의 합이라 서로 견줄 수 없습니다. 그래서 알려 준 쪽의 우선값부터 봅니다.",
      en: "The 2 of RIP counts routers and the 20 of OSPF is a sum of link costs, so they cannot be compared. The preference of the source is looked at instead.",
    },
  },
  {
    prompt: {
      ko: "A 에 '10.9.0.0/24 는 B 에게' 라는 줄을 사람이 적어 두었다. A 와 B 사이는 멀쩡한데 B 너머가 끊겼다. 이 줄은?",
      en: "Someone wrote a row on A that hands 10.9.0.0/24 to B. The link between A and B is fine, but the way beyond B breaks. What happens to the row?",
    },
    choices: [
      { ko: "저절로 표에서 빠진다", en: "It leaves the table by itself" },
      { ko: "우선값이 저절로 커진다", en: "Its preference value grows by itself" },
      { ko: "기본 경로로 바뀐다", en: "It turns into a default route" },
      {
        ko: "그대로 남고, 패킷은 B 까지 가서 길을 잃는다",
        en: "It stays, and packets travel to B only to get stuck there",
      },
    ],
    answer: 3,
    explanation: {
      ko: "사람이 적은 줄은 먼 곳의 일을 모릅니다. A 의 카드가 켜져 있는 한 그대로입니다. 배운 줄이었다면 B 가 거두어 갔을 것입니다.",
      en: "A hand-written row knows nothing about faraway events and stays as long as the card on A is up. Had it been learned, B would have withdrawn it.",
    },
  },
  {
    prompt: {
      ko: "표에 '10.0.0.0/8, 정적, 우선값 1' 과 '10.9.0.0/24, RIP, 우선값 120' 이 있다. 10.9.0.1 로 가는 패킷은 어느 줄을 따르나?",
      en: "The table holds 10.0.0.0/8 (static, preference 1) and 10.9.0.0/24 (RIP, preference 120). Which row does a packet to 10.9.0.1 follow?",
    },
    choices: [
      { ko: "/24. 더 자세하다", en: "The /24, because it is more specific" },
      { ko: "/8. 우선값이 작다", en: "The /8, because its preference is smaller" },
      { ko: "/8. 더 넓다", en: "The /8, because it covers more" },
      { ko: "둘에 다 맞으니 버린다", en: "Neither. It fits both, so it is dropped" },
    ],
    answer: 0,
    explanation: {
      ko: "우선값은 목적지가 똑같은 길끼리 표에 넣을 때만 견줍니다. 표에 든 뒤에는 가장 긴 접두사가 이깁니다.",
      en: "Preferences are compared only between ways to the same destination, when a row is put in. Once in the table, the longest prefix wins.",
    },
  },
  {
    prompt: {
      ko: "OSPF(110)로 배우는 목적지에 정적 줄을 하나 더 적으면서 우선값을 200 으로 준 까닭은?",
      en: "A destination is learned through OSPF (110). Why would someone add a static row for it with a preference of 200?",
    },
    choices: [
      { ko: "늘 이 길부터 쓰려고", en: "To always use this way first" },
      { ko: "두 길에 패킷을 나누려고", en: "To split packets over both ways" },
      {
        ko: "배운 길이 사라졌을 때만 쓰려고",
        en: "To use it only when the learned way is gone",
      },
      { ko: "목적지에 더 빨리 닿으려고", en: "To reach the destination faster" },
    ],
    answer: 2,
    explanation: {
      ko: "작은 값이 이기니 200 은 110 이 있는 동안 표에 들어가지 못합니다. 배운 길이 사라지면 그때 들어가는 예비 길입니다.",
      en: "The smaller value wins, so 200 stays out as long as 110 is there. It gets in when the learned way disappears, which makes it a spare.",
    },
  },
];
