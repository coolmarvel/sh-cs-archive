// TTL 과 캐시 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const DNS_TTL_AND_CACHE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "권한 서버가 www.example.com 의 A 레코드를 TTL 300 으로 답했다. 재귀 리졸버가 이 답을 캐시에 넣고 120초 뒤에 같은 질의를 받았을 때 돌려주는 TTL 값은?",
      en: "An authoritative server answers with TTL 300 for the A record of www.example.com. When the recursive resolver answers the same query from its cache 120 seconds later, what TTL does it send?",
    },
    choices: [
      { ko: "300초 그대로 돌려준다", en: "300 seconds unchanged" },
      { ko: "180초로 남은 시간을 줄여 돌려준다", en: "180 seconds, the remaining time" },
      { ko: "0초로 돌려준다", en: "0 seconds" },
      { ko: "600초로 늘려 돌려준다", en: "600 seconds, doubled" },
    ],
    answer: 1,
    explanation: {
      ko: "캐시에 든 레코드의 TTL 은 머무는 동안 초마다 줄어든다. 재귀 리졸버는 캐시에서 답할 때 처음 받은 값이 아니라 남은 시간을 TTL 칸에 적어 보내므로, 300 에서 120 이 줄어든 180 이 된다.",
      en: "A cached record's TTL ticks down while it sits in the cache. When answering from cache, the recursive resolver writes the remaining time into the TTL field, so 300 minus 120 gives 180.",
    },
  },
  {
    prompt: {
      ko: "TTL 이 0 인 DNS 레코드를 받은 재귀 리졸버의 올바른 동작은?",
      en: "How should a recursive resolver treat a DNS record whose TTL is 0?",
    },
    choices: [
      {
        ko: "지금 처리 중인 질의에만 쓰고 캐시에 넣지 않는다",
        en: "Use it only for the query in progress and do not cache it",
      },
      {
        ko: "만료 시간이 없으므로 영원히 캐시에 둔다",
        en: "Cache it forever because there is no expiry",
      },
      {
        ko: "오류로 보고 SERVFAIL 을 돌려준다",
        en: "Treat it as an error and return SERVFAIL",
      },
      {
        ko: "기본값 300초로 바꿔 캐시한다",
        en: "Replace it with a default 300-second TTL",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 1035 3.2.1절은 TTL 이 0 이면 지금 진행 중인 트랜잭션에만 쓰고 캐시해서는 안 된다고 정한다. 영원히 캐시한다는 뜻은 아니다.",
      en: "RFC 1035 section 3.2.1 specifies that a zero TTL means the record may be used only for the transaction in progress and must not be cached. It does not mean cache forever.",
    },
  },
  {
    prompt: {
      ko: "재귀 리졸버가 www.example.com 을 풀면서 example.com 의 NS 레코드(TTL 172800)와 glue 를 캐시했다. 곧이어 shop.example.com 의 A 를 처음 물으면 리졸버가 바깥에서 가장 먼저 묻는 서버는?",
      en: "While resolving www.example.com, a recursive resolver cached the NS record (TTL 172800) and glue for example.com. Next, a client asks for shop.example.com for the first time. Which outside server does the resolver ask first?",
    },
    choices: [
      { ko: "루트 서버부터 다시 묻는다", en: "The root server again" },
      { ko: "com 최상위 도메인 서버에 묻는다", en: "The com top-level domain server" },
      {
        ko: "루트와 com 을 건너뛰고 example.com 의 권한 서버에 곧장 묻는다",
        en: "Skip the root and com and ask the authoritative server for example.com directly",
      },
      {
        ko: "캐시에 shop 이 없으므로 곧바로 NXDOMAIN 을 답한다",
        en: "Return NXDOMAIN immediately because shop is not cached",
      },
    ],
    answer: 2,
    explanation: {
      ko: "RFC 1034 5.3.3절의 리졸버 알고리즘은 찾는 이름에서 부모로 올라가며 캐시에 NS 가 있는 가장 가까운 영역을 고른다. example.com 의 NS 와 glue 가 캐시에 있으므로 루트와 com 을 거치지 않고 곧장 example.com 의 권한 서버로 간다.",
      en: "The resolver algorithm in RFC 1034 section 5.3.3 climbs from the queried name to its parents and picks the closest zone with cached NS records. With example.com's NS and glue already cached, it skips the root and com and goes straight to example.com's server.",
    },
  },
  {
    prompt: {
      ko: "권한 서버에서 A 레코드의 주소를 새 IP 로 바꿨는데도 일부 사용자는 몇 분 동안 옛 IP 로 접속된다. 가장 알맞은 까닭은?",
      en: "After updating an A record's IP on the authoritative server, some users still reach the old IP for several minutes. What is the most likely reason?",
    },
    choices: [
      {
        ko: "이미 받아 둔 재귀 리졸버가 옛 레코드의 남은 TTL 이 다할 때까지 캐시에서 답하기 때문",
        en: "Recursive resolvers that already fetched the record keep serving the old value until its remaining TTL expires",
      },
      {
        ko: "권한 서버가 바뀐 값을 루트 서버에 밀어 넣는 데 몇 분 걸려서",
        en: "Because the authoritative server takes minutes to push the update to root servers",
      },
      {
        ko: "IPv4 주소는 항상 24시간 뒤에만 바뀌도록 정해져 있어서",
        en: "Because IPv4 records are fixed to change only after 24 hours",
      },
      {
        ko: "UDP 는 이전 패킷을 자동으로 되감아 보내기 때문",
        en: "Because UDP automatically replays older packets",
      },
    ],
    answer: 0,
    explanation: {
      ko: "DNS 권한 서버는 바뀐 값을 전 세계 리졸버에 먼저 밀어 보내지 않는다. 이미 이전 값을 받아 둔 리졸버는 그 레코드의 TTL 이 0 이 될 때까지 옛 값을 돌려주므로, 리졸버마다 새 값이 보이는 시점이 다르다.",
      en: "Authoritative servers do not push record updates to recursive resolvers worldwide. Resolvers that already cached the old answer keep serving it until its TTL expires, so different resolvers pick up the change at different times.",
    },
  },
];
