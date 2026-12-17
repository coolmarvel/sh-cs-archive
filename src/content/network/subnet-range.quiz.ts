// "서브넷의 첫 주소와 끝 주소" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SUBNET_RANGE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "호스트 주소 192.168.5.130/25 가 속한 서브넷의 브로드캐스트 주소는?",
      en: "What is the broadcast address of the subnet that the host address 192.168.5.130/25 belongs to?",
    },
    choices: [
      { ko: "192.168.5.127", en: "192.168.5.127" },
      { ko: "192.168.5.128", en: "192.168.5.128" },
      { ko: "192.168.5.255", en: "192.168.5.255" },
      { ko: "192.168.5.254", en: "192.168.5.254" },
    ],
    answer: 2,
    explanation: {
      ko: "/25 의 마지막 바이트 마스크는 128 이다. 130 과 AND 하면 128 이 네트워크 주소이고, 호스트 비트 7개를 모두 1 로 채우면 255 다. 127 은 앞쪽 절반 192.168.5.0/25 의 브로드캐스트 주소다.",
      en: "The last-byte mask of /25 is 128. ANDed with 130 it gives 128, the network address, and setting all 7 host bits gives 255. 127 is the broadcast address of the first half, 192.168.5.0/25.",
    },
  },
  {
    prompt: { ko: "172.16.0.0/12 의 끝 주소는?", en: "What is the last address of 172.16.0.0/12?" },
    choices: [
      { ko: "172.16.255.255", en: "172.16.255.255" },
      { ko: "172.31.255.255", en: "172.31.255.255" },
      { ko: "172.32.255.255", en: "172.32.255.255" },
      { ko: "172.255.255.255", en: "172.255.255.255" },
    ],
    answer: 1,
    explanation: {
      ko: "/12 는 둘째 바이트의 앞 4비트까지가 네트워크다. 16 은 00010000 이고 뒤 4비트를 1 로 채우면 00011111, 곧 31 이다. 그래서 172.32.0.1 은 이 블록 밖이다.",
      en: "In a /12 the network reaches into the first 4 bits of the second byte. 16 is 00010000; filling the last 4 bits with ones gives 00011111, 31. So 172.32.0.1 is outside this block.",
    },
  },
  {
    prompt: {
      ko: "/28 서브넷에서 기계에 줄 수 있는 주소는 몇 개인가?",
      en: "How many addresses in a /28 subnet can be given to machines?",
    },
    choices: [
      { ko: "28", en: "28" },
      { ko: "16", en: "16" },
      { ko: "15", en: "15" },
      { ko: "14", en: "14" },
    ],
    answer: 3,
    explanation: {
      ko: "호스트 비트가 4개라 주소는 16개다. 네트워크 주소와 브로드캐스트 주소를 빼면 14개가 남는다.",
      en: "With 4 host bits there are 16 addresses. Take away the network address and the broadcast address and 14 are left.",
    },
  },
  {
    prompt: {
      ko: "점대점 링크 198.51.100.6/31 의 양 끝 라우터에 줄 수 있는 주소는?",
      en: "Which addresses can the two routers at the ends of the point-to-point link 198.51.100.6/31 use?",
    },
    choices: [
      { ko: "198.51.100.6 과 198.51.100.7", en: "198.51.100.6 and 198.51.100.7" },
      {
        ko: "없다. 하나는 네트워크, 하나는 브로드캐스트 주소다",
        en: "None. One is the network address, the other the broadcast address",
      },
      { ko: "198.51.100.7 하나", en: "Only 198.51.100.7" },
      { ko: "198.51.100.5 와 198.51.100.6", en: "198.51.100.5 and 198.51.100.6" },
    ],
    answer: 0,
    explanation: {
      ko: "RFC 3021 은 /31 링크에서 두 주소를 호스트 주소로 읽어야 한다고 정한다. .5 와 .6 은 /30 인 198.51.100.4/30 에서 쓰는 두 주소다.",
      en: "RFC 3021 says that on a /31 link both addresses must be read as host addresses. .5 and .6 are the two usable addresses of the /30 block 198.51.100.4/30.",
    },
  },
];
