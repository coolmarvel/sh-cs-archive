// "같은 서브넷인가" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SAME_SUBNET_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "192.0.2.10/26 인 기계가 같은 스위치에 꽂힌 192.0.2.70 에게 패킷을 보낸다. ARP 로 MAC 을 묻는 주소는?",
      en: "A machine at 192.0.2.10/26 sends a packet to 192.0.2.70, plugged into the same switch. Whose MAC address does it ask for with ARP?",
    },
    choices: [
      { ko: "192.0.2.70", en: "192.0.2.70" },
      { ko: "기본 게이트웨이", en: "The default gateway's" },
      { ko: "192.0.2.63", en: "192.0.2.63" },
      { ko: "아무것도 묻지 않는다", en: "It asks nothing" },
    ],
    answer: 1,
    explanation: {
      ko: "/26 으로 뽑으면 .10 은 192.0.2.0, .70 은 192.0.2.64 라 다른 서브넷이다. 같은 스위치에 있어도 라우터에게 보내므로 게이트웨이의 MAC 을 묻는다.",
      en: "Masked with /26, .10 gives 192.0.2.0 and .70 gives 192.0.2.64, so they are in different subnets. Even on the same switch the packet goes to the router, so the machine asks for the gateway's MAC.",
    },
  },
  {
    prompt: {
      ko: "마스크가 /25 인 10.1.1.200 이 같은 서브넷으로 보는 주소는?",
      en: "Which address does 10.1.1.200 with a /25 mask see as being on the same subnet?",
    },
    choices: [
      { ko: "10.1.1.100", en: "10.1.1.100" },
      { ko: "10.1.1.127", en: "10.1.1.127" },
      { ko: "10.1.2.200", en: "10.1.2.200" },
      { ko: "10.1.1.130", en: "10.1.1.130" },
    ],
    answer: 3,
    explanation: {
      ko: "/25 로 뽑으면 200 은 128 이 된다. 130 도 128 이라 같다. 100 과 127 은 0 이 되고, 10.1.2.200 은 셋째 바이트가 다르다.",
      en: "Masked with /25, 200 becomes 128, and so does 130. 100 and 127 become 0, and 10.1.2.200 differs in the third byte.",
    },
  },
  {
    prompt: {
      ko: "A 는 B 를 다른 서브넷으로, B 는 A 를 같은 서브넷으로 본다. 어떻게 이런 일이 생기나?",
      en: "A sees B in another subnet, while B sees A in the same subnet. How can that happen?",
    },
    choices: [
      {
        ko: "두 기계의 마스크 길이가 다르고, 각자 자기 것으로 판단한다",
        en: "Their masks have different lengths and each decides with its own",
      },
      { ko: "두 기계가 서로 다른 케이블을 쓴다", en: "They use different kinds of cable" },
      { ko: "B 의 ARP 표가 비어 있다", en: "B's ARP table is empty" },
      { ko: "라우터가 꺼져 있다", en: "The router is switched off" },
    ],
    answer: 0,
    explanation: {
      ko: "상대의 마스크는 패킷에 적혀 있지 않다. 그래서 각자 자기 마스크로 판단하고, 길이가 다르면 답도 갈릴 수 있다.",
      en: "The other machine's mask is not written in the packet. Each machine decides with its own mask, so with different lengths the answers can differ.",
    },
  },
  {
    prompt: {
      ko: "다른 서브넷의 서버로 가는 패킷을 라우터에게 넘긴다. 이때 패킷의 IP 목적지 칸에 적힌 것은?",
      en: "A packet for a server in another subnet is handed to the router. What is in the packet's IP destination field?",
    },
    choices: [
      { ko: "라우터의 IP 주소", en: "The router's IP address" },
      { ko: "라우터의 MAC 주소", en: "The router's MAC address" },
      { ko: "서버의 IP 주소", en: "The server's IP address" },
      { ko: "브로드캐스트 주소", en: "The broadcast address" },
    ],
    answer: 2,
    explanation: {
      ko: "라우터의 것이 되는 것은 프레임의 목적지 MAC 뿐이다. IP 목적지는 마지막에 받을 서버 그대로라서, 라우터가 그것을 보고 다음 길을 정한다.",
      en: "Only the frame's destination MAC is the router's. The IP destination stays the server that should finally receive it, and the router uses it to decide the next step.",
    },
  },
];
