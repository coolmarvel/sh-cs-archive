// "주소가 둘인 이유" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WHY_TWO_ADDRESSES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A(192.168.0.10/24, 기본 게이트웨이 192.168.0.1)가 203.0.113.20 에게 IP 패킷을 보낸다. A 가 만드는 프레임의 목적지 MAC 과, 안에 든 패킷의 목적지 IP 는?",
      en: "A (192.168.0.10/24, default gateway 192.168.0.1) sends an IP packet to 203.0.113.20. What are the destination MAC of A's frame and the destination IP of the packet inside?",
    },
    choices: [
      { ko: "203.0.113.20 의 MAC, 203.0.113.20", en: "203.0.113.20's MAC, 203.0.113.20" },
      { ko: "게이트웨이의 MAC, 203.0.113.20", en: "The gateway's MAC, 203.0.113.20" },
      { ko: "게이트웨이의 MAC, 192.168.0.1", en: "The gateway's MAC, 192.168.0.1" },
      { ko: "A 자신의 MAC, 203.0.113.20", en: "A's own MAC, 203.0.113.20" },
    ],
    answer: 1,
    explanation: {
      ko: "목적지가 다른 네트워크에 있으므로 이번 구간의 다음 장비는 게이트웨이다. 프레임에는 그 MAC 을 적는다. 패킷의 목적지 IP 는 최종 목적지라서 끝까지 203.0.113.20 이다.",
      en: "The destination is on another network, so the next device on this link is the gateway, and the frame carries its MAC. The packet's destination IP is the final destination and stays 203.0.113.20 all the way.",
    },
  },
  {
    prompt: {
      ko: "패킷이 라우터 세 대를 지나 서버에 닿았다. 프레임은 모두 몇 개를 썼나?",
      en: "A packet passed three routers on its way to the server. How many frames did it take?",
    },
    choices: [
      { ko: "1개. 같은 프레임이 끝까지 간다", en: "1. The same frame goes all the way" },
      { ko: "2개. 나갈 때와 들어올 때", en: "2. One going out and one coming in" },
      { ko: "3개. 라우터마다 하나씩", en: "3. One per router" },
      { ko: "4개. 구간마다 하나씩", en: "4. One per link" },
    ],
    answer: 3,
    explanation: {
      ko: "라우터 세 대를 지나면 길은 네 구간으로 나뉜다. 첫 라우터까지 하나, 라우터 사이에 둘, 마지막 라우터에서 서버까지 하나다. 구간마다 프레임을 새로 만든다.",
      en: "Three routers split the path into four links, counting the one before the first router and the one after the last. Each link gets its own frame.",
    },
  },
  {
    prompt: {
      ko: "라우터가 패킷을 다음 구간으로 넘길 때 통째로 새로 적는 것은?",
      en: "When a router passes a packet to the next link, what does it write from scratch?",
    },
    choices: [
      { ko: "프레임의 출발지와 목적지 MAC", en: "The frame's source and destination MAC" },
      { ko: "패킷의 목적지 IP", en: "The packet's destination IP" },
      { ko: "패킷에 든 데이터", en: "The data in the packet" },
      { ko: "서버의 MAC 주소 자체", en: "The server's own MAC address" },
    ],
    answer: 0,
    explanation: {
      ko: "프레임은 한 구간에서만 쓰므로 라우터가 벗기고 새로 만든다. 출발지에는 라우터의 MAC, 목적지에는 다음 장비의 MAC 을 적는다. 패킷에서는 TTL 과 체크섬만 고친다.",
      en: "A frame is used on one link only, so the router removes it and builds a new one with its own MAC as the source and the next device's MAC as the destination. In the packet it only updates the TTL and the checksum.",
    },
  },
];
