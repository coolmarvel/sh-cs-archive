// "가장 긴 접두사가 이긴다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const LONGEST_PREFIX_MATCH_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "표에 0.0.0.0/0 (다음 홉 A), 172.16.0.0/12 (B), 172.16.4.0/22 (C), 172.16.4.0/24 (D) 가 있다. 172.16.6.9 로 가는 패킷은 어디로 가는가?",
      en: "A table has 0.0.0.0/0 (next hop A), 172.16.0.0/12 (B), 172.16.4.0/22 (C) and 172.16.4.0/24 (D). Where does a packet for 172.16.6.9 go?",
    },
    choices: [
      { ko: "A", en: "A" },
      { ko: "B", en: "B" },
      { ko: "C", en: "C" },
      { ko: "D", en: "D" },
    ],
    answer: 2,
    explanation: {
      ko: "셋째 바이트 6 을 /22 의 마스크 252 로 AND 하면 4 라서 C 와 맞는다. D 는 셋째 바이트가 정확히 4 여야 하므로 안 맞는다. 맞는 /0, /12, /22 가운데 가장 긴 C 가 이긴다.",
      en: "The third byte 6 ANDed with the /22 mask 252 gives 4, so C matches. D needs the third byte to be exactly 4, so it does not. Of the matching /0, /12 and /22, the longest, C, wins.",
    },
  },
  {
    prompt: {
      ko: "기본 경로를 표의 맨 윗줄에 적으면 어떻게 되나?",
      en: "What happens if the default route is written in the top row of the table?",
    },
    choices: [
      { ko: "모든 패킷이 기본 경로로 간다", en: "Every packet takes the default route" },
      { ko: "아무것도 달라지지 않는다", en: "Nothing changes" },
      {
        ko: "같은 서브넷으로도 라우터를 거친다",
        en: "Even the same subnet goes through the router",
      },
      { ko: "기본 경로를 쓰지 않게 된다", en: "The default route is no longer used" },
    ],
    answer: 1,
    explanation: {
      ko: "고르는 기준은 순서가 아니라 길이다. 기본 경로는 길이가 0 이라 어디에 적혀 있어도 다른 맞는 줄에 진다.",
      en: "Length decides, not order. The default route has length 0, so wherever it is written it loses to any other matching row.",
    },
  },
  {
    prompt: {
      ko: "기본 경로가 유선 (메트릭 100) 과 무선 (메트릭 600) 둘이고, 10.20.0.0/16 은 tun0 (메트릭 1000) 으로 간다. 10.20.1.5 로 가는 패킷은?",
      en: "There are two default routes, cable (metric 100) and Wi-Fi (metric 600), and 10.20.0.0/16 goes to tun0 (metric 1000). Where does a packet for 10.20.1.5 go?",
    },
    choices: [
      { ko: "유선", en: "Cable" },
      { ko: "무선", en: "Wi-Fi" },
      { ko: "유선과 무선으로 나눠 간다", en: "Split between cable and Wi-Fi" },
      { ko: "tun0", en: "tun0" },
    ],
    answer: 3,
    explanation: {
      ko: "길이를 먼저 본다. /16 이 /0 보다 길어 tun0 이 이기고, 메트릭은 견줄 일이 없다. 메트릭은 길이가 같은 줄끼리만 비교한다.",
      en: "Length comes first. The /16 is longer than the /0, so tun0 wins and the metric never comes into play. Metrics are compared only between rows of equal length.",
    },
  },
  {
    prompt: {
      ko: "라우터의 표에 목적지와 맞는 줄이 하나도 없으면?",
      en: "What does a router do if no row of its table matches the destination?",
    },
    choices: [
      {
        ko: "패킷을 버리고 ICMP 오류를 돌려보낸다",
        en: "It discards the packet and sends back an ICMP error",
      },
      { ko: "메트릭이 가장 작은 줄로 보낸다", en: "It uses the row with the smallest metric" },
      { ko: "모든 인터페이스로 복사해 보낸다", en: "It sends copies out of every interface" },
      { ko: "맞는 줄이 생길 때까지 보관한다", en: "It keeps the packet until a row matches" },
    ],
    answer: 0,
    explanation: {
      ko: "기본 경로까지 없으면 후보가 남지 않는다. RFC 1812 는 이때 패킷을 버리고 목적지 도달 불가를 알리는 ICMP 오류를 보내도록 한다.",
      en: "Without even a default route no candidate is left. RFC 1812 then has the router discard the packet and send an ICMP error saying the destination is unreachable.",
    },
  },
];
