// IPv6 조각화 확인 퀴즈.
import type { QuizQuestion } from "@/lib/quiz";

export const IPV6_FRAG_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "IPv6 경로에 MTU 1500, 1280, 1500 링크가 차례로 있다. 경로 MTU 를 모르는 A 가 ping -6 -M dont 로 1500바이트 패킷을 보냈다. 1280 링크 앞의 라우터 R1 은 어떻게 하는가?",
      en: "An IPv6 path has links of MTU 1500, 1280 and 1500 in order. A, without knowing the path MTU, sends a 1500-byte packet using ping -6 -M dont. What does router R1 in front of the 1280 link do?",
    },
    choices: [
      {
        ko: "Fragment 헤더를 붙여 1280 과 나머지로 쪼개 넘긴다",
        en: "It adds a Fragment header, splits the packet into 1280 and the rest, and forwards both",
      },
      {
        ko: "IPv6 에는 DF 깃발이 없으니 그냥 넘기고 링크가 알아서 자른다",
        en: "IPv6 has no DF flag, so it forwards the packet and lets the link cut it",
      },
      {
        ko: "아무 알림 없이 버린다. IPv6 에는 크기 초과 오류 메시지가 없다",
        en: "It drops it silently because IPv6 has no oversize error message",
      },
      {
        ko: "버리고 mtu 1280 을 담은 Packet Too Big 을 보낸다. 그 뒤 A 가 직접 Fragment 헤더로 쪼개며 조각당 데이터는 1232바이트다",
        en: "It drops the packet and returns Packet Too Big with mtu 1280; afterward A fragments it with a Fragment header, 1232 data bytes per piece",
      },
    ],
    answer: 3,
    explanation: {
      ko: "RFC 8200 4.5절에서 IPv6 조각 나누기는 출발지 노드만 하고 길 위의 라우터는 하지 않는다. 따라서 -M dont 여도 R1 은 버리고 Packet Too Big(mtu=1280)을 돌려보낸다. 그 뒤 A 가 IPv6 기본 헤더 40 과 Fragment 확장 헤더 8 을 뺀 1232바이트 단위로 직접 쪼갠다.",
      en: "Under RFC 8200 section 4.5, only source nodes perform IPv6 fragmentation; routers never fragment. Even with -M dont, R1 drops the packet and sends Packet Too Big (mtu=1280), after which A splits the payload in 1232-byte chunks (1280 - 40 - 8).",
    },
  },
  {
    prompt: {
      ko: "IPv6 의 Fragment 확장 헤더를 IPv4 기본 헤더의 조각 필드와 비교했을 때 올바른 설명은?",
      en: "How does the IPv6 Fragment extension header compare with IPv4's fragmentation fields?",
    },
    choices: [
      {
        ko: "Next Header 값 44 로 식별되는 8바이트 확장 헤더이며, 오프셋은 8바이트 단위 그대로이고 Identification 이 32비트로 두 배 넓어졌다",
        en: "It is an 8-byte extension header identified by Next Header 44, keeping 8-byte offset units while widening Identification to 32 bits",
      },
      {
        ko: "IPv6 기본 40바이트 헤더에 항상 포함되며 Identification 은 8비트로 줄었다",
        en: "It stays inside the 40-byte base IPv6 header and shrinks Identification to 8 bits",
      },
      {
        ko: "IPv6 에도 DF 깃발이 남아 있어 0 으로 끄면 라우터가 쪼갤 수 있다",
        en: "IPv6 keeps a DF flag so routers may fragment whenever DF is 0",
      },
      {
        ko: "IPv6 재조립 시한은 15초이고 첫 조각이 없어도 Time Exceeded 를 보낸다",
        en: "IPv6 uses a 15-second reassembly timer and sends Time Exceeded even without fragment zero",
      },
    ],
    answer: 0,
    explanation: {
      ko: "IPv6 는 쪼갤 때만 Next Header 44 로 이어지는 8바이트 Fragment 확장 헤더를 붙인다. 13비트 오프셋(8바이트 단위)과 M 깃발은 그대로 옮겨 왔고 Identification 만 16비트에서 32비트로 두 배 커졌으며 DF 깃발은 사라졌다. 재조립 시한은 60초다(RFC 8200 4.5절).",
      en: "IPv6 attaches an 8-byte Fragment extension header (Next Header 44) only when needed. The 13-bit offset (8-byte units) and M flag carry over, Identification doubles to 32 bits, DF is removed, and the reassembly timeout is 60 seconds (RFC 8200 section 4.5).",
    },
  },
  {
    prompt: {
      ko: "IPv6 에서 모든 링크가 최소 1280바이트 MTU 를 지켜야 하는 규칙과 관련해 맞는 것은?",
      en: "Which statement is true regarding IPv6's 1280-byte minimum link MTU rule?",
    },
    choices: [
      {
        ko: "MTU 576 링크에도 IPv6 주소를 자유롭게 붙이고 576 단위로 조각낼 수 있다",
        en: "IPv6 addresses can be freely assigned to MTU 576 links and fragmented to 576",
      },
      {
        ko: "경로 MTU 발견(PMTUD)을 구현하지 않은 IPv6 노드는 패킷 크기를 최대 1280바이트로 제한해야 한다",
        en: "An IPv6 node that does not implement Path MTU Discovery must limit packets to at most 1280 bytes",
      },
      {
        ko: "A 가 경로 MTU 1280 을 배우면 B 에서 돌아오는 응답도 자동으로 1280 에 맞춰진다",
        en: "Once A learns Path MTU 1280, B's returning replies automatically shrink to 1280 too",
      },
      {
        ko: "1280바이트보다 좁은 링크는 IPv6 라우터가 IP 계층에서 직접 쪼개 넘긴다",
        en: "Links narrower than 1280 are split at the IP layer by IPv6 routers",
      },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 8200 5절은 모든 IPv6 링크 MTU 를 1280 이상으로 정하며(1280 미만 링크는 아래 계층에서 처리), 실험에서 리눅스도 MTU 576 링크에 IPv6 주소 할당을 거절했다. RFC 8201 은 PMTUD 미구현 노드가 1280 을 최대 크기로 쓰도록 정한다. 경로 MTU 는 방향마다 따로 찾는다.",
      en: "RFC 8200 section 5 mandates link MTU >= 1280 (narrower links must fragment below IPv6; Linux rejects IPv6 addresses on MTU 576). RFC 8201 requires nodes without PMTUD to cap packets at 1280 bytes, and Path MTU is discovered separately per direction.",
    },
  },
];
