// "장비는 몇 계층까지 보나" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const DEVICES_BY_LAYER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "라우터가 패킷을 어디로 보낼지 정할 때 주로 보는 것은?",
      en: "What does a router mainly look at to decide where to forward a packet?",
    },
    choices: [
      { ko: "이더넷 헤더의 MAC 주소", en: "The MAC address in the Ethernet header" },
      { ko: "IP 헤더의 도착 주소", en: "The destination address in the IP header" },
      { ko: "TCP 헤더의 포트 번호", en: "The port number in the TCP header" },
      { ko: "HTTP 요청의 경로", en: "The path in the HTTP request" },
    ],
    answer: 1,
    explanation: {
      ko: "라우터는 3계층 장비라 IP 도착 주소를 보고 다음 길을 고른다. 스위치는 MAC 주소를, L4 장비는 포트 번호까지 본다.",
      en: "A router is a layer 3 device that picks the next hop from the destination IP address. A switch looks at MAC addresses, and an L4 device also at port numbers.",
    },
  },
  {
    prompt: {
      ko: "NAT 를 하지 않는 라우터를 지났다. 바뀌지 않는 것은?",
      en: "A packet passes a router that does no NAT. What stays the same?",
    },
    choices: [
      { ko: "도착 MAC 주소", en: "The destination MAC address" },
      { ko: "IP 헤더의 TTL", en: "The TTL in the IP header" },
      { ko: "프레임의 FCS", en: "The FCS of the frame" },
      { ko: "도착 IP 주소", en: "The destination IP address" },
    ],
    answer: 3,
    explanation: {
      ko: "IP 주소는 최종 목적지를 가리키므로 그대로다. 프레임은 새로 만들어져 MAC 주소와 FCS 가 바뀌고, TTL 은 1 줄어든다.",
      en: "The IP address points to the final destination, so it stays. The frame is built anew, which changes the MAC addresses and the FCS, and the TTL goes down by 1.",
    },
  },
  {
    prompt: {
      ko: "허브와 스위치의 차이로 맞는 것은?",
      en: "Which is the right difference between a hub and a switch?",
    },
    choices: [
      {
        ko: "허브는 모든 포트로 되풀이하고, 스위치는 도착 MAC 이 있는 포트로만 보낸다",
        en: "A hub repeats to every port; a switch sends only to the port with the destination MAC",
      },
      {
        ko: "허브는 IP 주소를, 스위치는 포트 번호를 본다",
        en: "A hub looks at IP addresses, a switch at port numbers",
      },
      { ko: "허브만 케이블을 꽂을 수 있다", en: "Only a hub takes cables" },
      {
        ko: "스위치는 프레임마다 TTL 을 줄인다",
        en: "A switch lowers the TTL of every frame",
      },
    ],
    answer: 0,
    explanation: {
      ko: "허브는 1계층 장비라 신호를 읽지 않고 되풀이한다. 스위치는 2계층 장비라 이더넷 헤더를 읽는다. TTL 은 3계층의 라우터가 줄인다.",
      en: "A hub works at layer 1 and repeats the signal without reading it. A switch works at layer 2 and reads the Ethernet header. Lowering the TTL is what a layer 3 router does.",
    },
  },
];
