// 없다는 답도 캐시한다 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const DNS_NEGATIVE_CACHING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "어느 영역 파일에서 SOA 레코드의 TTL 은 3600 이고, SOA 의 MINIMUM 칸은 900 이다. 이 영역의 권한 서버가 없는 이름에 NXDOMAIN 으로 답할 때, 리졸버가 이 부정 응답을 캐시해도 되는 시간은?",
      en: "In a zone file the SOA record has a TTL of 3600 and the SOA's MINIMUM field is 900. When the zone's authoritative server answers a missing name with NXDOMAIN, how long may a resolver cache this negative answer?",
    },
    choices: [
      { ko: "3600초", en: "3600 seconds" },
      { ko: "4500초", en: "4500 seconds" },
      { ko: "캐시하면 안 된다", en: "It must not be cached" },
      { ko: "900초", en: "900 seconds" },
    ],
    answer: 3,
    explanation: {
      ko: "권한 서버는 부정 응답의 권한 구역에 영역의 SOA 를 넣고, 그 TTL 을 SOA 레코드의 TTL 과 MINIMUM 가운데 작은 쪽으로 적는다. 이 TTL 이 부정 응답을 캐시해도 되는 시간이므로 900초다(RFC 2308 3, 5절). 두 값을 더하지 않으며, SOA 가 없는 부정 응답이라면 캐시하지 않는 것이 맞다.",
      en: "The authoritative server puts the zone's SOA in the Authority section with its TTL set to the smaller of the SOA record's TTL and MINIMUM. That TTL is how long the negative answer may be cached, so 900 seconds (RFC 2308 sections 3 and 5). The values are not added; a negative response without an SOA should not be cached.",
    },
  },
  {
    prompt: {
      ko: "응답의 RCODE 가 0(NOERROR)이고 Answer 구역이 비어 있으며, Authority 구역에 SOA 레코드가 들어 있다. 이 응답의 뜻은?",
      en: "A DNS response has RCODE 0 (NOERROR), an empty Answer section, and an SOA record in the Authority section. What does this response mean?",
    },
    choices: [
      {
        ko: "NODATA: 그 이름은 존재하지만 요청한 레코드 종류만 없다",
        en: "NODATA: the name exists, but it has no record of the requested type",
      },
      {
        ko: "NXDOMAIN: 그 이름 자체가 아예 없다",
        en: "NXDOMAIN: the name does not exist at all",
      },
      {
        ko: "위임 안내: 다른 권한 서버에게 다시 물어라",
        en: "Referral: ask another authoritative server",
      },
      {
        ko: "SERVFAIL: 권한 서버 장애로 답할 수 없다",
        en: "SERVFAIL: the authoritative server failed",
      },
    ],
    answer: 0,
    explanation: {
      ko: "NODATA 는 별도의 RCODE 가 없고 RCODE 0(NOERROR)에 Answer 가 비어 있는 모양으로 온다. Authority 에 SOA 가 있으면(SOA 만 있든 SOA 와 NS 가 함께 있든) NODATA 이고, NS 만 있을 때만 위임 안내다(RFC 2308 2절). 이름 자체가 없으면 RCODE 3(NXDOMAIN)이다.",
      en: "NODATA has no separate RCODE; it arrives as RCODE 0 (NOERROR) with an empty Answer section. When Authority carries an SOA (alone or with NS), it is NODATA; only NS alone is a referral (RFC 2308 section 2). A nonexistent name uses RCODE 3 (NXDOMAIN).",
    },
  },
  {
    prompt: {
      ko: "리졸버가 www.example.com 의 AAAA 레코드에 대해 NODATA 를 캐시했을 때, 바로 이어서 www.example.com 의 A 레코드를 물으면 어떻게 되는가?",
      en: "A resolver has cached a NODATA response for the AAAA record of www.example.com. Right after, a client asks for the A record of www.example.com. What happens?",
    },
    choices: [
      {
        ko: "NODATA 의 캐시 열쇠에 레코드 종류가 포함되므로, A 질의는 캐시된 AAAA NODATA 를 쓰지 않고 따로 푼다",
        en: "Because the NODATA cache key includes the record type, the A query does not reuse the AAAA NODATA entry and is resolved separately",
      },
      {
        ko: "이름이 같으므로 A 질의에도 곧바로 NODATA 를 돌려준다",
        en: "Because the name matches, it immediately returns NODATA for A as well",
      },
      {
        ko: "이름이 없는 것과 같으므로 NXDOMAIN 을 돌려준다",
        en: "It treats the name as missing and returns NXDOMAIN",
      },
      {
        ko: "캐시된 SOA 를 지우고 루트 서버부터 다시 묻는다",
        en: "It clears the cached SOA and restarts from the root server",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 2308 5절에 따라 NXDOMAIN 은 (이름, 클래스)로 캐시해 어떤 종류의 질의에도 재사용하지만, NODATA 는 (이름, 종류, 클래스)로 캐시한다. 따라서 AAAA 가 없다는 캐시가 있어도 A 레코드 질의는 정상적으로 조회한다.",
      en: "Under RFC 2308 section 5, NXDOMAIN is cached by (name, class) and applies to any type, whereas NODATA is cached by (name, type, class). So a cached NODATA for AAAA does not block a lookup for A.",
    },
  },
];
