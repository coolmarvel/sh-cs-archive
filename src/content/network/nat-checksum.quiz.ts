// "NAT 가 고치는 체크섬" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const NAT_CHECKSUM_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "NAT 가 출발지 IP 주소만 바꾸고 포트는 그대로 뒀다. 그런데도 TCP 체크섬을 고쳐야 하는 까닭은?",
      en: "The NAT changed only the source IP address and left the port alone. Why does the TCP checksum still have to be fixed?",
    },
    choices: [
      {
        ko: "TCP 체크섬이 IP 주소가 든 의사 헤더까지 덮기 때문",
        en: "Because the TCP checksum also covers a pseudo header that holds the IP addresses",
      },
      {
        ko: "라우터가 TTL 을 64 에서 63 으로 줄였기 때문",
        en: "Because the router lowered the TTL from 64 to 63",
      },
      {
        ko: "NAT 가 TCP 순서 번호도 새로 정하기 때문",
        en: "Because the NAT also picks a new TCP sequence number",
      },
      {
        ko: "TCP 체크섬은 홉마다 다시 계산하도록 정해져 있기 때문",
        en: "Because the TCP checksum must be recomputed at every hop",
      },
    ],
    answer: 0,
    explanation: {
      ko: "TCP 와 UDP 의 체크섬은 출발지와 도착지 주소가 든 의사 헤더를 함께 더한다. 레슨의 패킷에서 0x1774 가 0xadca 로 바뀐 것도 주소 때문이다. TTL 은 IP 헤더에 있어 IP 헤더 체크섬만 바꾸고, 홉마다 다시 계산하는 것도 IP 헤더 체크섬이다.",
      en: "The TCP and UDP checksums also add up a pseudo header with the source and destination addresses. That is why 0x1774 became 0xadca in the lesson's packet. The TTL lives in the IP header and affects only the IP header checksum, which is also the one recomputed at every hop.",
    },
  },
  {
    prompt: {
      ko: "NAT 를 하지 않는 보통 라우터가 패킷을 넘기며 TTL 만 하나 줄였다. 고쳐야 할 체크섬은?",
      en: "A plain router that does no NAT forwards a packet and only lowers the TTL by one. Which checksum has to be fixed?",
    },
    choices: [
      { ko: "둘 다", en: "Both" },
      { ko: "TCP 체크섬만", en: "Only the TCP checksum" },
      { ko: "IP 헤더 체크섬만", en: "Only the IP header checksum" },
      { ko: "둘 다 그대로", en: "Neither" },
    ],
    answer: 2,
    explanation: {
      ko: "TTL 은 IP 헤더의 칸이라 IP 헤더 체크섬만 덮는다. 의사 헤더에는 TTL 이 없으므로 TCP 체크섬은 그대로 맞는다.",
      en: "The TTL is a field of the IP header, covered only by the IP header checksum. The pseudo header has no TTL, so the TCP checksum stays right.",
    },
  },
  {
    prompt: {
      ko: "RFC 1624 의 방법으로 체크섬을 고칠 때 필요한 것을 모두 고르면?",
      en: "What is all you need to fix a checksum the way RFC 1624 describes?",
    },
    choices: [
      {
        ko: "패킷의 헤더와 본문 전체",
        en: "The whole packet, header and data",
      },
      {
        ko: "새로 바뀐 값만",
        en: "Only the new value",
      },
      {
        ko: "옛 체크섬과 패킷의 길이",
        en: "The old checksum and the packet's length",
      },
      {
        ko: "옛 체크섬과, 바뀐 칸의 옛 값과 새 값",
        en: "The old checksum, plus the old and new values of the changed fields",
      },
    ],
    answer: 3,
    explanation: {
      ko: "식은 HC' = ~(~HC + ~m + m') 이다. 옛 체크섬 HC 를 뒤집어 합으로 되돌리고, 옛 값 m 을 빼고(뒤집어 더하고) 새 값 m' 을 더한 뒤 다시 뒤집는다. 바뀌지 않은 칸은 이미 합에 들어 있으므로 읽지 않는다.",
      en: "The equation is HC' = ~(~HC + ~m + m'). Flip the old checksum HC back into a sum, take out the old value m (by adding its complement), add the new value m', and flip again. The unchanged fields are already in the sum, so they are never read.",
    },
  },
];
