// "접두사 길이와 넷마스크" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PREFIX_AND_MASK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: { ko: "/27 의 넷마스크는?", en: "What is the netmask of /27?" },
    choices: [
      { ko: "255.255.255.192", en: "255.255.255.192" },
      { ko: "255.255.255.224", en: "255.255.255.224" },
      { ko: "255.255.255.240", en: "255.255.255.240" },
      { ko: "255.255.255.27", en: "255.255.255.27" },
    ],
    answer: 1,
    explanation: {
      ko: "27 은 24 + 3 이라 마지막 바이트의 앞 3비트가 1 이다. 128 + 64 + 32 = 224 다. 192 는 /26, 240 은 /28 이다.",
      en: "27 is 24 + 3, so the first 3 bits of the last byte are ones: 128 + 64 + 32 = 224. 192 is /26 and 240 is /28.",
    },
  },
  {
    prompt: {
      ko: "접두사 길이를 /24 에서 /22 로 줄이면 주소 수는?",
      en: "The prefix is shortened from /24 to /22. What happens to the number of addresses?",
    },
    choices: [
      { ko: "4분의 1 이 된다", en: "It drops to a quarter" },
      { ko: "2배가 된다", en: "It doubles" },
      { ko: "4배가 된다", en: "It becomes four times as many" },
      { ko: "그대로다", en: "It stays the same" },
    ],
    answer: 2,
    explanation: {
      ko: "길이가 1 줄 때마다 호스트 비트가 하나 늘어 주소 수가 두 배가 된다. 두 비트면 네 배, 256 개에서 1,024 개다.",
      en: "Each bit taken off the length adds a host bit and doubles the addresses. Two bits make it four times as many, from 256 to 1,024.",
    },
  },
  {
    prompt: {
      ko: "다음 가운데 넷마스크가 될 수 없는 것은?",
      en: "Which of these cannot be a netmask?",
    },
    choices: [
      { ko: "255.255.240.0", en: "255.255.240.0" },
      { ko: "255.255.255.254", en: "255.255.255.254" },
      { ko: "255.0.0.0", en: "255.0.0.0" },
      { ko: "255.255.0.255", en: "255.255.0.255" },
    ],
    answer: 3,
    explanation: {
      ko: "마스크의 1 은 앞에서부터 이어져야 한다. 255.255.0.255 는 1 이 16개, 0 이 8개, 다시 1 이 8개라 중간이 끊긴다. 나머지는 차례로 /20, /31, /8 이다.",
      en: "The ones of a mask must run from the front without a gap. 255.255.0.255 has 16 ones, 8 zeros and 8 more ones, so it is broken in the middle. The others are /20, /31 and /8.",
    },
  },
  {
    prompt: {
      ko: "접두사 길이가 0 인 줄 0.0.0.0/0 의 넷마스크와, 이 줄에 맞는 주소는?",
      en: "What is the netmask of the line 0.0.0.0/0, whose prefix length is 0, and which addresses match it?",
    },
    choices: [
      { ko: "255.255.255.255, 주소 하나", en: "255.255.255.255, a single address" },
      { ko: "255.0.0.0, 0 으로 시작하는 주소", en: "255.0.0.0, addresses starting with 0" },
      { ko: "0.0.0.0, 모든 주소", en: "0.0.0.0, every address" },
      {
        ko: "마스크가 없어 어떤 주소와도 맞지 않는다",
        en: "There is no mask, so no address matches",
      },
    ],
    answer: 2,
    explanation: {
      ko: "/0 은 네트워크 비트가 하나도 없어 마스크가 2^32 - 2^32 = 0, 곧 0.0.0.0 이다. 견줄 비트가 없으니 모든 주소와 맞고, 그래서 기본 경로가 0.0.0.0/0 을 쓴다.",
      en: "A /0 has no network bits, so its mask is 2^32 - 2^32 = 0, that is 0.0.0.0. With no bits to compare, every address matches, which is why the default route uses 0.0.0.0/0.",
    },
  },
];
