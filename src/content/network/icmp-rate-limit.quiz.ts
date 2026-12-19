import type { QuizQuestion } from "@/lib/quiz";

export const ICMP_RATE_LIMIT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "A 가 처음 보내 보는 리눅스 호스트 B 의 닫힌 UDP 포트 20개로 데이터그램 20개를 한꺼번에 보냈다. B 는 icmp_ratelimit 1000, icmp_ratemask 6168 기본값이다. A 가 받는 Port Unreachable 은 몇 개인가?",
      en: "A sends 20 datagrams at once to 20 closed UDP ports on Linux host B, which has defaults icmp_ratelimit 1000 and icmp_ratemask 6168. How many Port Unreachables does A get?",
    },
    choices: [
      { ko: "1개", en: "1" },
      { ko: "6개", en: "6" },
      { ko: "20개", en: "20" },
      { ko: "0개. Port Unreachable 은 보내지 않는다", en: "0. Port Unreachable is never sent" },
    ],
    answer: 1,
    explanation: {
      ko: "기본 마스크 6168 에 유형 3 이 들어 있고, inet_peer_xrlim_allow 는 상대마다 간격의 6배(XRLIM_BURST_FACTOR 6) 토큰 버킷을 가득 채워 시작한다. 그래서 처음 6개만 즉시 나가고 나머지 14개는 억제된다.",
      en: "Default mask 6168 includes type 3, and inet_peer_xrlim_allow starts each new peer with a full 6-token bucket (XRLIM_BURST_FACTOR 6). Six replies go out at once and 14 are suppressed.",
    },
  },
  {
    prompt: {
      ko: "리눅스 기본 icmp_ratemask 값 6168(0x1818)에서 제한 대상에 포함되지 않거나 커널이 예외 처리하는 메시지는 무엇일까요?",
      en: "Which ICMP messages bypass Linux's default rate limit (icmp_ratemask 6168 / 0x1818)?",
    },
    choices: [
      {
        ko: "Time Exceeded(유형 11)와 Port Unreachable(유형 3, 코드 3)",
        en: "Time Exceeded (type 11) and Port Unreachable (type 3, code 3)",
      },
      {
        ko: "Echo Reply(유형 0, 마스크 밖)와 Frag Needed(유형 3 코드 4, PMTU 발견 보호 예외)",
        en: "Echo Reply (type 0, outside mask) and Frag Needed (type 3 code 4, exempted to protect PMTUD)",
      },
      { ko: "Parameter Problem(유형 12)만 예외", en: "Only Parameter Problem (type 12)" },
      {
        ko: "모든 ICMP 메시지가 예외 없이 1초당 1개로 제한된다",
        en: "Every ICMP message is strictly limited to 1/sec",
      },
    ],
    answer: 1,
    explanation: {
      ko: "6168(0x1818)은 비트 3, 4, 11, 12 를 켠 값이라 유형 0 Echo Reply 는 제한 대상이 아니며, 유형 3 코드 4 Frag Needed 는 커널 icmp.c 가 경로 MTU 발견이 깨지지 않도록 따로 제외한다.",
      en: "6168 (0x1818) sets bits 3, 4, 11, and 12, leaving Echo Reply (0) untouched, and net/ipv4/icmp.c explicitly exempts Frag Needed (3, 4) so PMTUD keeps working.",
    },
  },
  {
    prompt: {
      ko: "ICMP 오류 속도 제한에 대한 IPv4(RFC 1812)와 IPv6(RFC 4443) 규격의 차이는 무엇일까요?",
      en: "How do IPv4 (RFC 1812) and IPv6 (RFC 4443) compare on ICMP error rate limiting?",
    },
    choices: [
      {
        ko: "IPv4 는 라우터가 제한할 수 있어야 한다고 권고(SHOULD)하고, IPv6 는 노드가 반드시 제한해야 한다(MUST)고 못 박으며 토큰 버킷을 권한다",
        en: "IPv4 recommends rate limiting for routers (SHOULD), while IPv6 requires it (MUST) and recommends a token bucket",
      },
      {
        ko: "IPv6 에서는 속도 제한을 금지한다",
        en: "IPv6 forbids rate limiting",
      },
      {
        ko: "IPv4 는 토큰 버킷을 금지한다",
        en: "IPv4 forbids token buckets",
      },
      {
        ko: "둘 다 Echo Reply 만 제한하도록 정한다",
        en: "Both restrict only Echo Reply",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 1812 4.3.2.8절은 라우터의 오류 속도 제한을 SHOULD 로 정했고, RFC 4443 2.4절은 ICMPv6 오류 속도 제한을 MUST 로 강화하면서 traceroute 같은 몰림을 견디도록 토큰 버킷을 권한다.",
      en: "RFC 1812 section 4.3.2.8 specifies SHOULD for IPv4 routers, while RFC 4443 section 2.4 makes ICMPv6 error rate limiting a MUST and recommends a token bucket for bursts like traceroute.",
    },
  },
];
