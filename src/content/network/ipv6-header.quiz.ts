// "IPv6 헤더와 비교" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const IPV6_HEADER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "IPv4 헤더에는 있지만 IPv6 헤더에는 없는 칸은?",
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
      ko: "IPv6 헤더에는 IP 계층의 체크섬이 없어 라우터가 Hop Limit 을 줄여도 다시 계산할 것이 없다. Hop Limit 은 IPv4 의 TTL, Next Header 는 Protocol 에 해당하고, 주소는 128비트로 길어졌다.",
      en: "The IPv6 header has no IP-layer checksum, so a router has nothing to recompute after reducing the Hop Limit. Hop Limit corresponds to TTL, Next Header to Protocol, and the addresses grew to 128 bits.",
    },
  },
  {
    prompt: {
      ko: "IPv6 헤더는 IPv4 헤더보다 칸이 적은데 왜 40바이트로 더 긴가?",
      en: "The IPv6 header has fewer fields than the IPv4 header. Why is it longer, at 40 bytes?",
    },
    choices: [
      { ko: "주소 하나가 128비트라서", en: "Because one address is 128 bits" },
      { ko: "체크섬이 커져서", en: "Because the checksum grew" },
      { ko: "옵션이 늘 들어 있어서", en: "Because options are always included" },
      { ko: "빈칸을 채워 넣어서", en: "Because it is padded" },
    ],
    answer: 0,
    explanation: {
      ko: "주소 둘이 32바이트를 차지하고, 나머지 여섯 칸은 모두 더해 8바이트다. 체크섬은 아예 없고 옵션은 필요할 때만 확장 헤더로 붙는다.",
      en: "The two addresses take 32 bytes, and the other six fields add up to 8. There is no checksum at all, and options are attached as extension headers only when needed.",
    },
  },
  {
    prompt: {
      ko: "IPv6 헤더의 Next Header 가 6 이다. 뜻은?",
      en: "The Next Header of an IPv6 header is 6. What does it mean?",
    },
    choices: [
      { ko: "IPv6 라는 뜻", en: "It means IPv6" },
      { ko: "확장 헤더가 여섯 개 있다", en: "There are six extension headers" },
      { ko: "여섯 홉을 더 갈 수 있다", en: "It can go six more hops" },
      { ko: "바로 뒤에 TCP 헤더가 온다", en: "A TCP header comes right after it" },
    ],
    answer: 3,
    explanation: {
      ko: "Next Header 는 IPv4 의 Protocol 과 같은 번호 목록을 쓴다. 6 은 여기서도 TCP 다. 버전 6 은 Version 칸에, 남은 홉은 Hop Limit 에 적힌다.",
      en: "Next Header uses the same list of numbers as the IPv4 Protocol field, so 6 is TCP here too. Version 6 is in the Version field, and the hops left are in the Hop Limit.",
    },
  },
  {
    prompt: {
      ko: "IPv6 패킷이 다음 네트워크로 나가기에 너무 크다. 길 위의 라우터가 조각을 나누나?",
      en: "An IPv6 packet is too big for the next network. Does a router on the way fragment it?",
    },
    choices: [
      { ko: "나눈다. IPv4 와 같다", en: "Yes, as in IPv4" },
      { ko: "나누지 않는다. 조각은 보낸 쪽만 나눈다", en: "No. Only the source fragments" },
      { ko: "DF 가 꺼져 있을 때만 나눈다", en: "Only when DF is off" },
      { ko: "받는 쪽에 물어보고 나눈다", en: "After asking the receiver" },
    ],
    answer: 1,
    explanation: {
      ko: "RFC 8200 은 IPv4 와 달리 조각 나누기를 보낸 쪽 노드만 한다고 정한다. 그래서 조각용 칸은 기본 헤더에서 빠지고, 필요할 때만 확장 헤더로 붙는다. DF 도 IPv6 헤더에는 없다.",
      en: "RFC 8200 says that, unlike in IPv4, fragmentation is performed only by source nodes. That is why the fragment fields left the basic header and come as an extension header when needed. IPv6 has no DF flag either.",
    },
  },
];
