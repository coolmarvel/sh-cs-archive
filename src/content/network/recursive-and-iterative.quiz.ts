// 누가 누구에게 묻나 레슨의 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const RECURSIVE_AND_ITERATIVE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "캐시가 빈 재귀 리졸버가 www.example.com 의 A 레코드를 푼다. 루트 서버, com 서버, example.com 권한 서버에 차례로 물을 때, AA 비트가 켜진 응답에 그 A 레코드를 담아 보내는 쪽은?",
      en: "A recursive resolver with an empty cache resolves the A record of www.example.com. Asking the root, com and example.com servers in turn, which one returns that A record with the AA bit set?",
    },
    choices: [
      { ko: "루트 서버", en: "The root server" },
      { ko: "com 서버", en: "The com server" },
      { ko: "example.com 의 권한 서버", en: "The authoritative server for example.com" },
      { ko: "재귀 리졸버 자신", en: "The recursive resolver itself" },
    ],
    answer: 2,
    explanation: {
      ko: "루트와 com 서버는 그 이름의 권한 서버가 아니므로 답 구역이 빈 위임 안내(referral)를 보낸다(AA=0). 영역의 원본 자료로 답하는 example.com 권한 서버만 AA 를 켠다(RFC 1035 4.1.1절). 재귀 리졸버가 스텁에게 돌려주는 응답은 RD 와 RA 가 켜지지만 AA 는 꺼져 있다.",
      en: "The root and com servers are not authoritative for that name, so they return referrals with an empty Answer section and AA clear. Only the authoritative server for example.com sets AA (RFC 1035 section 4.1.1). The recursive resolver's reply to the stub has RD and RA set but AA clear.",
    },
  },
  {
    prompt: {
      ko: "DNS 헤더의 RD 와 RA 비트에 대한 설명으로 맞는 것은?",
      en: "Which statement about the RD and RA bits in a DNS header is right?",
    },
    choices: [
      {
        ko: "RA 가 켜져 있으면 이번 질의가 반드시 재귀로 처리되었다는 뜻이다",
        en: "RA set always means this query was processed recursively",
      },
      {
        ko: "스텁은 RD 를 켜서 재귀 리졸버에게 묻고, 재귀 리졸버는 권한 서버에 RD 를 끄고 묻는다",
        en: "The stub sets RD when asking the recursive resolver, and the resolver clears RD when asking authoritative servers",
      },
      {
        ko: "모든 권한 서버는 재귀 모드를 반드시 지원해야 한다",
        en: "Every authoritative server must support recursive mode",
      },
      {
        ko: "RD 는 답하는 서버가 응답에만 적는 비트다",
        en: "RD is a bit set only by the answering server in a response",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RD 는 묻는 쪽이 재귀를 원할 때 켜고 응답에 그대로 복사된다. RA 는 서버가 재귀를 해 줄 수 있는지를 알릴 뿐이며, 응답에 RD 와 RA 가 함께 켜져 있어야 재귀로 처리된 것이다(RFC 1034 4.3.1절). 비재귀(반복) 응답은 모든 서버가 지원해야 하지만 재귀 모드는 선택이다.",
      en: "The asker sets RD to request recursion, and it is copied into the response. RA only announces whether recursion is available; both RD and RA must be set for recursive handling (RFC 1034 section 4.3.1). Non-recursive mode is required, while recursive mode is optional.",
    },
  },
  {
    prompt: {
      ko: "루트 서버에 dig +norecurse @198.41.0.4 www.example.com A 로 직접 물었을 때 돌아오는 위임 안내(referral)의 생김새는?",
      en: "What does the referral returned by asking a root server directly with dig +norecurse @198.41.0.4 www.example.com A look like?",
    },
    choices: [
      {
        ko: "답 구역에 www.example.com 의 A 레코드가 바로 들어 있다",
        en: "The Answer section holds the A record of www.example.com directly",
      },
      {
        ko: "답 구역이 비어 있고, 권한 구역에 com 의 NS, 덧붙임 구역에 그 서버 주소들이 들어 있다",
        en: "The Answer section is empty, Authority holds the NS records for com, and Additional holds their addresses",
      },
      {
        ko: "RCODE 가 NXDOMAIN(3) 이고 권한 구역에 SOA 가 들어 있다",
        en: "RCODE is NXDOMAIN (3) and Authority holds an SOA record",
      },
      {
        ko: "AA 비트가 켜져 있고 네 구역이 모두 비어 있다",
        en: "The AA bit is set and all four sections are empty",
      },
    ],
    answer: 1,
    explanation: {
      ko: "위임 안내(referral)는 답 구역이 비어 있고 AA 비트가 꺼져 있다(RFC 9499). 대신 권한 구역에 다음 영역(com)의 NS 레코드가, 덧붙임 구역에 그 서버들의 주소(glue)가 담긴다.",
      en: "A referral has an empty Answer section and AA clear (RFC 9499). Authority carries the NS records of the next zone (com), and Additional may carry their addresses (glue).",
    },
  },
];
