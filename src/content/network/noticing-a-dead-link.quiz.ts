// "끊긴 것을 아는 데 걸리는 시간" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const NOTICING_A_DEAD_LINK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A 와 C 사이에 스위치가 있고, 스위치와 C 를 잇는 선이 뽑혔다. A 의 랜 카드는?",
      en: "A switch sits between A and C, and the cable from the switch to C is pulled. What happens to the network card of A?",
    },
    choices: [
      { ko: "신호가 사라져 바로 꺼진다", en: "It loses its signal and goes down at once" },
      { ko: "10초 뒤에 꺼진다", en: "It goes down after 10 seconds" },
      { ko: "그대로 켜져 있다", en: "It stays up" },
      { ko: "C 가 끊겼다는 신호를 받는다", en: "It gets a signal saying that C is cut off" },
    ],
    answer: 2,
    explanation: {
      ko: "카드가 보는 것은 바로 옆 스위치의 신호입니다. 스위치와의 선은 멀쩡하니 A 는 인사가 오지 않는 것으로만 알 수 있습니다.",
      en: "What the card sees is the signal of the switch next to it, and that cable is fine. A can tell only from the hellos that stop coming.",
    },
  },
  {
    prompt: {
      ko: "인사는 10초마다, 포기는 40초다. 상대의 인사를 듣고 4초 뒤에 스위치 너머가 끊겼다. 끊긴 때부터 얼마 뒤에 포기하나?",
      en: "Hellos come every 10 seconds and the limit is 40. The far side of a switch breaks 4 seconds after a hello arrived. How long after the break does the router give up?",
    },
    choices: [
      { ko: "36초", en: "36 seconds" },
      { ko: "40초", en: "40 seconds" },
      { ko: "44초", en: "44 seconds" },
      { ko: "4초", en: "4 seconds" },
    ],
    answer: 0,
    explanation: {
      ko: "시계는 마지막 인사를 들은 때부터 돕니다. 끊길 때 이미 4초가 지났으니 남은 것은 36초입니다.",
      en: "The clock runs from the last hello. 4 seconds had already gone by when the link broke, so 36 are left.",
    },
  },
  {
    prompt: {
      ko: "두 라우터 가운데 한쪽의 OSPF 만 인사 간격을 5초로 줄이고 다른 쪽은 10초로 두었다. 어떻게 되나?",
      en: "On one of two routers, the OSPF hello interval is cut to 5 seconds. The other keeps 10. What happens?",
    },
    choices: [
      { ko: "끊긴 것을 더 빨리 안다", en: "Breaks are noticed sooner" },
      { ko: "느린 쪽인 10초에 맞춰진다", en: "Both settle on the slower one, 10 seconds" },
      { ko: "빠른 쪽인 5초에 맞춰진다", en: "Both settle on the faster one, 5 seconds" },
      {
        ko: "인사를 서로 버려 이웃이 되지 못한다",
        en: "Both drop the hellos and never become neighbors",
      },
    ],
    answer: 3,
    explanation: {
      ko: "인사 안에 간격과 포기하는 시간이 적혀 있고, 제 것과 다르면 버립니다. 이 값은 양쪽에서 함께 바꿔야 합니다.",
      en: "A hello carries the interval and the time to give up, and it is dropped if they differ from one's own. Both sides have to change together.",
    },
  },
  {
    prompt: {
      ko: "OSPF 와 BGP 를 함께 쓰는 라우터에서, 저마다 인사를 자주 하게 하는 대신 BFD 를 켜면 좋은 점은?",
      en: "A router runs OSPF and BGP. What is gained by turning on BFD instead of making each greet more often?",
    },
    choices: [
      {
        ko: "선이 끊겨도 패킷을 하나도 잃지 않는다",
        en: "No packet is lost when a link breaks",
      },
      {
        ko: "한 벌의 가벼운 인사로 알아낸 것을 둘이 함께 쓴다",
        en: "One light exchange notices the break, and both use the result",
      },
      {
        ko: "끊긴 선이 저절로 이어진다",
        en: "The broken link repairs itself",
      },
      {
        ko: "새 길을 셈하지 않아도 된다",
        en: "No new way has to be worked out",
      },
    ],
    answer: 1,
    explanation: {
      ko: "BFD 는 살았는지만 묻고, 끊기면 그 소식을 여러 프로토콜에 알립니다. 알아내기까지의 짧은 동안에는 여전히 패킷을 잃습니다.",
      en: "BFD only asks whether the other side is alive and tells every protocol if it is not. Packets are still lost in the short time before it notices.",
    },
  },
];
