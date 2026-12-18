// DNS 메시지와 레코드 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const DNS_RECORDS_AND_MESSAGE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "shop.example.com 의 A 레코드를 물었는데 그 마디에는 CNAME www.example.com. 만 있고 www.example.com 에 A 203.0.113.80 이 있다. 권한 서버가 돌려주는 Answer 구역에 들어가는 레코드는?",
      en: "A query asks for the A record of shop.example.com, which only has CNAME www.example.com., while www.example.com has A 203.0.113.80. What does the authoritative server put in the Answer section?",
    },
    choices: [
      {
        ko: "shop.example.com 의 CNAME 한 줄만 넣고 끝낸다",
        en: "Only the CNAME line for shop.example.com",
      },
      {
        ko: "www.example.com 의 A 한 줄만 넣는다",
        en: "Only the A line for www.example.com",
      },
      {
        ko: "shop.example.com 의 CNAME 과 www.example.com 의 A 두 줄을 함께 넣는다",
        en: "Both the CNAME for shop.example.com and the A record for www.example.com",
      },
      {
        ko: "Answer 는 비우고 Authority 에 CNAME 을 넣는다",
        en: "Leave Answer empty and put the CNAME in Authority",
      },
    ],
    answer: 2,
    explanation: {
      ko: "서버가 찾는 종류의 레코드 대신 CNAME 을 만나면 CNAME 을 Answer 구역에 넣고 정식 이름에서 질의를 다시 시작한다(RFC 1034 3.6.2절). 그래서 답 구역에 별명을 알리는 CNAME 한 줄과 정식 이름 www.example.com 의 A 한 줄이 함께 돌아온다.",
      en: "When a server meets a CNAME instead of the requested type, it puts the CNAME in the Answer section and restarts the query at the canonical name (RFC 1034 section 3.6.2). So Answer carries both the CNAME line and the A record of www.example.com.",
    },
  },
  {
    prompt: {
      ko: "영역 꼭대기 마디인 example.com. 에 CNAME 레코드를 둘 수 없는 까닭은?",
      en: "Why can you not put a CNAME record at the zone apex example.com.?",
    },
    choices: [
      {
        ko: "CNAME 이 있는 마디에는 다른 레코드를 함께 둘 수 없는데, 영역 꼭대기에는 SOA 와 NS 가 꼭 있어야 하기 때문",
        en: "A node with a CNAME cannot coexist with other records, and a zone apex must hold SOA and NS",
      },
      {
        ko: "CNAME 은 길이가 63바이트를 넘는 이름에만 쓸 수 있어서",
        en: "Because CNAME is only allowed for names longer than 63 bytes",
      },
      {
        ko: "영역 꼭대기는 IPv6 전용이라서 AAAA 만 허용되기 때문",
        en: "Because a zone apex is IPv6-only and allows only AAAA records",
      },
      {
        ko: "CNAME 은 Authority 구역에만 넣을 수 있기 때문",
        en: "Because CNAME records may appear only in the Authority section",
      },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 1034 3.6.2절과 RFC 2181 10.1절은 CNAME 이 있는 이름에는 다른 레코드 종류를 함께 두지 말라고 정한다(DNSSEC 서명과 키 레코드만 예외). 영역의 꼭대기 마디에는 SOA 와 NS 가 반드시 있어야 하므로, 꼭대기에는 CNAME 을 둘 수 없다.",
      en: "RFC 1034 section 3.6.2 and RFC 2181 section 10.1 forbid other record types at the same owner name as a CNAME (with DNSSEC records as the exception). Because a zone apex must carry SOA and NS, it cannot also have a CNAME.",
    },
  },
  {
    prompt: {
      ko: "IPv4 주소 203.0.113.80 의 이름을 PTR 레코드로 찾을 때 DNS 에 묻는 이름은?",
      en: "Which name is queried in DNS to look up the PTR record for IPv4 address 203.0.113.80?",
    },
    choices: [
      { ko: "203.0.113.80.in-addr.arpa.", en: "203.0.113.80.in-addr.arpa." },
      { ko: "80.113.0.203.in-addr.arpa.", en: "80.113.0.203.in-addr.arpa." },
      { ko: "80.113.0.203.ip6.arpa.", en: "80.113.0.203.ip6.arpa." },
      { ko: "203.0.113.80.ptr.arpa.", en: "203.0.113.80.ptr.arpa." },
    ],
    answer: 1,
    explanation: {
      ko: "PTR 역조회는 IPv4 주소의 네 바이트를 거꾸로 적고 in-addr.arpa. 를 붙인다(RFC 1035 3.5절). 이렇게 뒤집어야 이름의 오른쪽, 곧 주소의 앞쪽 바이트부터 네트워크 블록 단위로 영역을 나눠 맡길 수 있다. ip6.arpa. 는 IPv6 용이다.",
      en: "A PTR reverse lookup writes the four IPv4 octets backwards and appends in-addr.arpa. (RFC 1035 section 3.5). Reversing them lets zones be delegated from the right end of the name, matching the leading network prefix. ip6.arpa. is for IPv6.",
    },
  },
  {
    prompt: {
      ko: "DNS 헤더에서 질의와 응답이 짝인지 맞추는 칸과, 서버 쪽 장애로 처리하지 못했음을 알리는 RCODE 의 조합으로 맞는 것은?",
      en: "Which pair correctly names the header field that matches a reply to its query and the RCODE for a server-side failure?",
    },
    choices: [
      { ko: "Opcode 와 RCODE 1 (FORMERR)", en: "Opcode and RCODE 1 (FORMERR)" },
      { ko: "ID 와 RCODE 2 (SERVFAIL)", en: "ID and RCODE 2 (SERVFAIL)" },
      { ko: "ID 와 RCODE 3 (NXDOMAIN)", en: "ID and RCODE 3 (NXDOMAIN)" },
      { ko: "Z 와 RCODE 5 (REFUSED)", en: "Z and RCODE 5 (REFUSED)" },
    ],
    answer: 1,
    explanation: {
      ko: "16비트 ID 는 질의를 만든 쪽이 고른 번호이고 응답에 그대로 복사되어 어느 질의의 답인지 맞춘다(RFC 1035 4.1.1절). RCODE 2 (SERVFAIL) 는 서버 쪽 문제로 처리하지 못했다는 뜻이고, RCODE 3 (NXDOMAIN) 은 그런 이름이 없다는 뜻, RCODE 1 은 질의 형식 오류, RCODE 5 는 정책 거절이다.",
      en: "The 16-bit ID is chosen by the sender of the query and copied into the response to match replies to queries (RFC 1035 section 4.1.1). RCODE 2 (SERVFAIL) means a server-side failure, RCODE 3 (NXDOMAIN) means no such name, RCODE 1 is a format error, and RCODE 5 is policy refusal.",
    },
  },
];
