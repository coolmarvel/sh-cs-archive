import type { QuizQuestion } from "@/lib/quiz";

export const ICMP_MESSAGES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A 가 라우터 R1, R2 를 지나야 닿는 B 에게 ping -c 1 -t 2 를 보냈다. R2 가 돌려보낸 Time Exceeded 안에 담긴 원래 IP 헤더의 TTL 값은?",
      en: "A sends ping -c 1 -t 2 to B across routers R1 and R2. What TTL appears in the quoted original IP header inside R2's Time Exceeded?",
    },
    choices: [
      { ko: "0", en: "0" },
      { ko: "1", en: "1" },
      { ko: "2", en: "2" },
      { ko: "64", en: "64" },
    ],
    answer: 1,
    explanation: {
      ko: "A 가 TTL 2 로 보내고 R1 이 1 로 줄여 넘겼다. R2 는 TTL 이 1 이하라 버리고 받은 그대로의 헤더를 담으므로 담긴 TTL 은 1 이다. 64 는 오류 메시지 자체에 R2 가 새로 넣은 TTL 이다.",
      en: "A sent TTL 2 and R1 lowered it to 1. R2 drops it at TTL 1 and quotes the header unchanged, so the quoted TTL is 1. 64 is the fresh TTL R2 sets on the error message itself.",
    },
  },
  {
    prompt: {
      ko: "Destination Unreachable 코드 0(Net Unreachable)과 코드 1(Host Unreachable)은 어떤 상황에서 갈릴까요?",
      en: "When does a router send Destination Unreachable code 0 (Net Unreachable) versus code 1 (Host Unreachable)?",
    },
    choices: [
      {
        ko: "코드 0 은 라우팅 표에 맞는 경로가 아예 없을 때, 코드 1 은 직접 붙은 망의 호스트가 ARP 에 답하지 않을 때",
        en: "Code 0 when no routing table entry matches at all; code 1 when a directly attached host fails to answer ARP",
      },
      {
        ko: "코드 0 은 TCP 실패, 코드 1 은 UDP 실패",
        en: "Code 0 for TCP failures and code 1 for UDP failures",
      },
      {
        ko: "코드 0 은 호스트가 보내고, 코드 1 은 방화벽이 보낸다",
        en: "Code 0 comes from hosts and code 1 comes from firewalls",
      },
      {
        ko: "코드 0 은 IPv4 전용, 코드 1 은 IPv6 전용",
        en: "Code 0 is IPv4 only and code 1 is IPv6 only",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 1812 5.2.7.1절과 실험에서 라우팅 표에 경로가 아예 없으면 코드 0, 바로 붙은 망의 호스트가 ARP 에 답하지 않으면 코드 1 이 돌아왔다. 둘 다 잠깐의 경로 흔들림일 수 있어 힌트로만 다뤄야 한다.",
      en: "Per RFC 1812 section 5.2.7.1 and the lab, a missing route produces code 0 while an unanswered ARP on an attached subnet produces code 1. Both must be treated only as hints.",
    },
  },
  {
    prompt: {
      ko: "RFC 1122 3.2.2절이 ICMP 오류 메시지를 보내지 말라고(MUST NOT) 정한 경우에 해당하는 것은 무엇일까요?",
      en: "Which packet MUST NOT trigger an ICMP error message under RFC 1122 section 3.2.2?",
    },
    choices: [
      { ko: "TTL 이 다한 유니캐스트 Echo 요청", en: "A unicast Echo Request whose TTL ran out" },
      {
        ko: "닫힌 UDP 포트로 온 유니캐스트 데이터그램",
        en: "A unicast datagram sent to a closed UDP port",
      },
      {
        ko: "IP 브로드캐스트 주소로 온 패킷이나 첫 조각이 아닌 IP 조각",
        en: "A packet sent to an IP broadcast address or a non-initial IP fragment",
      },
      {
        ko: "DF 가 켜진 1500바이트 유니캐스트 패킷",
        en: "A 1500-byte unicast packet with DF set",
      },
    ],
    answer: 2,
    explanation: {
      ko: "브로드캐스트와 멀티캐스트 패킷에 오류를 보내면 망 전체가 한꺼번에 답해 폭풍이 생기고, 둘째 이후 조각에는 포트 정보가 없어 프로세스를 가릴 수 없다. Echo 는 질의 메시지이므로 Time Exceeded 를 받을 수 있다.",
      en: "Sending errors for broadcasts causes network storms, and non-initial fragments lack port numbers. Echo is a query message, so an expired Echo still gets Time Exceeded.",
    },
  },
];
