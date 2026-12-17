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
      ko: "자바에서 넷마스크를 int mask = -1 << (32 - prefix); 로 만든다. prefix 가 0 이면 mask 는?",
      en: "In Java a netmask is built as int mask = -1 << (32 - prefix);. What is mask when prefix is 0?",
    },
    choices: [
      { ko: "-1, 곧 255.255.255.255", en: "-1, that is 255.255.255.255" },
      { ko: "0, 곧 0.0.0.0", en: "0, that is 0.0.0.0" },
      { ko: "ArithmeticException 이 난다", en: "An ArithmeticException is thrown" },
      { ko: "컴파일 오류", en: "A compile error" },
    ],
    answer: 0,
    explanation: {
      ko: "왼쪽이 int 인 시프트는 거리의 아래 5비트만 쓴다. 32 는 아래 5비트가 0 이라 -1 << 32 는 -1 이다. 그래서 prefix 0 은 따로 0 으로 처리해야 한다.",
      en: "A shift whose left operand is an int uses only the low 5 bits of the distance. The low 5 bits of 32 are 0, so -1 << 32 is -1. That is why prefix 0 has to be handled separately as 0.",
    },
  },
];
