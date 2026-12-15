// IP 헤더와 TTL 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const IP_HEADER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "IPv4 헤더의 IHL 값이 5 다. 헤더는 몇 바이트인가?",
      en: "An IPv4 header has an IHL of 5. How many bytes long is the header?",
    },
    choices: [
      { ko: "5바이트", en: "5 bytes" },
      { ko: "20바이트", en: "20 bytes" },
      { ko: "40바이트", en: "40 bytes" },
      { ko: "60바이트", en: "60 bytes" },
    ],
    answer: 1,
    explanation: {
      ko: "IHL 은 헤더 길이를 32비트(4바이트) 단위로 적는다. 5 x 4 = 20바이트이고, 5 는 올바른 헤더의 최솟값이다. 60바이트는 IHL 15 일 때의 최댓값, 40바이트는 IPv6 헤더다.",
      en: "IHL gives the header length in 32-bit (4-byte) words. 5 x 4 = 20 bytes, and 5 is the minimum for a correct header. 60 bytes is the maximum with IHL 15, and 40 bytes is the IPv6 header.",
    },
  },
  {
    prompt: {
      ko: "A 가 TTL 2 로 보낸 패킷이 라우터 R1, R2, R3 을 지나 B 로 가야 한다. 어떻게 되나?",
      en: "A sends a packet with TTL 2 that must pass routers R1, R2 and R3 to reach B. What happens?",
    },
    choices: [
      {
        ko: "R1 이 버리고 Time Exceeded 를 보낸다",
        en: "R1 discards it and sends Time Exceeded",
      },
      {
        ko: "R2 가 버리고 A 에게 Time Exceeded 를 보낸다",
        en: "R2 discards it and sends Time Exceeded to A",
      },
      {
        ko: "R3 이 버리고 B 에게 알린다",
        en: "R3 discards it and tells B",
      },
      { ko: "TTL 0 으로 B 에 도착한다", en: "It reaches B with TTL 0" },
    ],
    answer: 1,
    explanation: {
      ko: "R1 이 2 를 1 로 줄여 넘기고, R2 가 줄이자 0 이 된다. TTL 이 0 이 되면 라우터는 패킷을 버리고 보낸 곳에 ICMP Time Exceeded(Type 11, Code 0)를 보내야 한다(RFC 1812). tracert 는 이 메시지로 R2 가 두 번째 홉임을 알아낸다.",
      en: "R1 reduces 2 to 1 and forwards it; when R2 reduces it, it becomes 0. At TTL 0 the router must discard the packet and send ICMP Time Exceeded (Type 11, Code 0) to the source (RFC 1812). tracert uses this message to learn that R2 is the second hop.",
    },
  },
  {
    prompt: {
      ko: "IPv4 헤더의 Protocol 필드가 17 이다. 데이터 칸에 든 것은?",
      en: "The Protocol field of an IPv4 header is 17. What is in the data part?",
    },
    choices: [
      { ko: "ICMP 메시지", en: "An ICMP message" },
      { ko: "TCP 세그먼트", en: "A TCP segment" },
      { ko: "UDP 데이터그램", en: "A UDP datagram" },
      { ko: "IPv6 패킷", en: "An IPv6 packet" },
    ],
    answer: 2,
    explanation: {
      ko: "IANA 프로토콜 번호에서 1 은 ICMP, 6 은 TCP, 17 은 UDP 다. 받는 쪽 IP 는 이 번호를 보고 헤더를 뗀 데이터를 UDP 에게 넘긴다.",
      en: "In the IANA protocol numbers, 1 is ICMP, 6 is TCP and 17 is UDP. The receiving IP looks at this number and hands the data, header removed, to UDP.",
    },
  },
  {
    prompt: {
      ko: "라우터가 IPv4 패킷의 TTL 을 64 에서 63 으로 줄였다. 헤더 체크섬은 어떻게 해야 하나?",
      en: "A router reduced the TTL of an IPv4 packet from 64 to 63. What must happen to the header checksum?",
    },
    choices: [
      {
        ko: "그대로 둔다. 체크섬은 보낸 쪽만 계산한다",
        en: "Leave it. Only the sender computes the checksum",
      },
      {
        ko: "바뀐 헤더에 맞게 다시 계산한다",
        en: "Recompute it for the changed header",
      },
      {
        ko: "0 으로 만들어 검사를 끈다",
        en: "Set it to 0 to switch the check off",
      },
      {
        ko: "데이터까지 넣어 다시 계산한다",
        en: "Recompute it over the data as well",
      },
    ],
    answer: 1,
    explanation: {
      ko: "헤더 체크섬은 헤더만 덮고, TTL 처럼 바뀌는 필드가 있어서 헤더를 처리하는 곳마다 다시 계산하고 검사한다(RFC 791). 그대로 두면 다음 라우터가 망가진 패킷으로 보고 버린다. 바뀐 것이 TTL 뿐이면 증분 갱신도 허락된다(RFC 1812).",
      en: "The header checksum covers the header only, and because fields such as TTL change, it is recomputed and verified wherever the header is processed (RFC 791). Left unchanged, the next router would treat the packet as damaged and discard it. When only TTL changed, an incremental update is also allowed (RFC 1812).",
    },
  },
  {
    prompt: {
      ko: "옵션 없는 TCP 세그먼트에 HELLO 5바이트를 담아 옵션 없는 IPv4 로 보낸다. Total Length 는?",
      en: "HELLO (5 bytes) goes in a TCP segment without options, sent over IPv4 without options. What is the Total Length?",
    },
    choices: [
      { ko: "5", en: "5" },
      { ko: "25", en: "25" },
      { ko: "40", en: "40" },
      { ko: "45", en: "45" },
    ],
    answer: 3,
    explanation: {
      ko: "Total Length 는 IP 헤더와 데이터를 합친 데이터그램 전체 길이다. IP 헤더 20 + TCP 헤더 20 + 데이터 5 = 45. 헤더만 세는 IHL(5)과 헷갈리지 말자.",
      en: "Total Length is the length of the whole datagram, IP header plus data. IP header 20 + TCP header 20 + data 5 = 45. Do not confuse it with IHL (5), which counts only the header.",
    },
  },
  {
    prompt: {
      ko: "IPv4 헤더에는 있지만 IPv6 헤더에는 없는 필드는?",
      en: "Which field is in the IPv4 header but not in the IPv6 header?",
    },
    choices: [
      { ko: "Hop Limit", en: "Hop Limit" },
      { ko: "Next Header", en: "Next Header" },
      { ko: "Header Checksum", en: "Header Checksum" },
      { ko: "Source Address", en: "Source Address" },
    ],
    answer: 2,
    explanation: {
      ko: "IPv6 헤더에는 IP 계층의 체크섬이 없어 라우터가 Hop Limit 을 줄여도 다시 계산할 것이 없다. Hop Limit 은 IPv4 의 TTL, Next Header 는 IPv4 의 Protocol 에 해당하고, 주소는 128비트로 길어졌다(RFC 8200).",
      en: "The IPv6 header has no IP-layer checksum, so a router has nothing to recompute after reducing Hop Limit. Hop Limit corresponds to IPv4's TTL, Next Header to IPv4's Protocol, and the addresses grew to 128 bits (RFC 8200).",
    },
  },
];
