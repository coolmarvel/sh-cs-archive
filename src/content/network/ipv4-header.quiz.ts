// "IPv4 헤더 읽기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const IPV4_HEADER_QUIZ: readonly QuizQuestion[] = [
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
      ko: "IHL 은 헤더 길이를 32비트, 곧 4바이트 단위로 적는다. 5 x 4 = 20바이트이고, 5 는 올바른 헤더의 최솟값이다. 60바이트는 IHL 15 일 때의 최댓값이다.",
      en: "IHL gives the header length in 32-bit, that is 4-byte, units. 5 x 4 = 20 bytes, and 5 is the minimum for a correct header. 60 bytes is the maximum, with IHL 15.",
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
      ko: "Total Length 는 IP 헤더와 데이터를 합친 전체 길이다. IP 헤더 20, TCP 헤더 20, 데이터 5 를 더해 45 다. 헤더만 세는 IHL 과 헷갈리지 말자.",
      en: "Total Length is the length of the whole datagram, header plus data: IP header 20, TCP header 20 and data 5 make 45. Do not confuse it with IHL, which counts only the header.",
    },
  },
  {
    prompt: {
      ko: "받은 IPv4 패킷의 첫 바이트가 16진수 46 이다. TCP 헤더는 어디서 시작하나?",
      en: "The first byte of an IPv4 packet is hexadecimal 46. Where does the TCP header begin?",
    },
    choices: [
      { ko: "앞에서 24바이트를 건너뛴 곳", en: "After skipping 24 bytes" },
      { ko: "앞에서 20바이트를 건너뛴 곳", en: "After skipping 20 bytes" },
      { ko: "앞에서 46바이트를 건너뛴 곳", en: "After skipping 46 bytes" },
      { ko: "IPv6 패킷이라 알 수 없다", en: "Unknown, because this is an IPv6 packet" },
    ],
    answer: 0,
    explanation: {
      ko: "위쪽 4비트 4 는 버전이고 아래쪽 4비트 6 이 IHL 이다. 6 x 4 = 24바이트가 헤더다. 옵션이 4바이트 붙어 있다는 뜻이니, 늘 20 이라고 믿으면 옵션을 TCP 로 잘못 읽는다.",
      en: "The upper 4 bits, 4, are the version and the lower 4 bits, 6, are the IHL. 6 x 4 = 24 bytes of header, so there are 4 bytes of options. Assume it is always 20 and you read the options as TCP.",
    },
  },
  {
    prompt: {
      ko: "라우터가 다음 길을 고를 때 보는 칸은?",
      en: "Which field does a router look at to choose the path?",
    },
    choices: [
      { ko: "Identification", en: "Identification" },
      { ko: "Source Address", en: "Source Address" },
      { ko: "Destination Address", en: "Destination Address" },
      { ko: "Header Checksum", en: "Header Checksum" },
    ],
    answer: 2,
    explanation: {
      ko: "받을 곳의 주소가 길을 정한다. 옵션 없는 헤더라면 마지막 네 바이트가 그 주소다. Identification 은 조각을 맞출 때, Header Checksum 은 헤더가 망가졌는지 볼 때 쓴다.",
      en: "The destination address decides the path. In a header without options it is the last four bytes. Identification is for reassembling fragments, and the Header Checksum is for detecting a damaged header.",
    },
  },
];
