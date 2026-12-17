// "서브넷 나누기" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const SPLITTING_A_SUBNET_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "/24 하나를 /28 로 나누면?",
      en: "What do you get by splitting one /24 into /28 blocks?",
    },
    choices: [
      {
        ko: "조각 8개, 조각마다 쓸 수 있는 주소 30개",
        en: "8 blocks with 30 usable addresses each",
      },
      {
        ko: "조각 16개, 조각마다 쓸 수 있는 주소 14개",
        en: "16 blocks with 14 usable addresses each",
      },
      {
        ko: "조각 16개, 조각마다 쓸 수 있는 주소 16개",
        en: "16 blocks with 16 usable addresses each",
      },
      {
        ko: "조각 4개, 조각마다 쓸 수 있는 주소 62개",
        en: "4 blocks with 62 usable addresses each",
      },
    ],
    answer: 1,
    explanation: {
      ko: "4비트를 빌리므로 조각은 16개다. 조각마다 호스트 비트가 4개 남아 주소 16개이고, 양 끝을 빼면 14개다.",
      en: "Borrowing 4 bits gives 16 blocks. Each keeps 4 host bits, so 16 addresses, and 14 without the two ends.",
    },
  },
  {
    prompt: {
      ko: "192.0.2.0/24 를 /26 넷으로 나눴다. 192.0.2.200 은 어느 조각인가?",
      en: "192.0.2.0/24 was split into four /26 blocks. Which block holds 192.0.2.200?",
    },
    choices: [
      { ko: "192.0.2.0/26", en: "192.0.2.0/26" },
      { ko: "192.0.2.64/26", en: "192.0.2.64/26" },
      { ko: "192.0.2.128/26", en: "192.0.2.128/26" },
      { ko: "192.0.2.192/26", en: "192.0.2.192/26" },
    ],
    answer: 3,
    explanation: {
      ko: "조각은 64 의 배수에서 시작한다. 200 을 넘지 않는 가장 큰 64 의 배수는 192 다.",
      en: "The blocks start at multiples of 64. The largest multiple of 64 that does not exceed 200 is 192.",
    },
  },
  {
    prompt: {
      ko: "기계 100대를 둘 서브넷을 되도록 작게 만들려고 한다. 알맞은 길이는?",
      en: "You want the smallest subnet that holds 100 machines. Which length fits?",
    },
    choices: [
      { ko: "/25", en: "/25" },
      { ko: "/26", en: "/26" },
      { ko: "/27", en: "/27" },
      { ko: "/28", en: "/28" },
    ],
    answer: 0,
    explanation: {
      ko: "/25 는 126개를 쓸 수 있고 /26 은 62개뿐이다. 100대가 들어가는 가장 작은 조각은 /25 다.",
      en: "A /25 has 126 usable addresses, a /26 only 62. The smallest block that holds 100 machines is the /25.",
    },
  },
  {
    prompt: {
      ko: "다음 가운데 /25 하나로 묶을 수 있는 둘은?",
      en: "Which pair can be joined into a single /25?",
    },
    choices: [
      { ko: "192.0.2.64/26 과 192.0.2.128/26", en: "192.0.2.64/26 and 192.0.2.128/26" },
      { ko: "192.0.2.0/26 과 192.0.2.192/26", en: "192.0.2.0/26 and 192.0.2.192/26" },
      { ko: "192.0.2.128/26 과 192.0.2.192/26", en: "192.0.2.128/26 and 192.0.2.192/26" },
      { ko: "192.0.2.0/26 과 192.0.2.128/26", en: "192.0.2.0/26 and 192.0.2.128/26" },
    ],
    answer: 2,
    explanation: {
      ko: "앞 25비트가 같아야 한다. 128 은 10, 192 는 11 로 시작해 첫 비트가 같으므로 192.0.2.128/25 로 묶인다. 64 와 128 은 이웃이지만 01 과 10 이라 첫 비트가 다르다.",
      en: "The first 25 bits must agree. 128 starts with 10 and 192 with 11, so the first bit is the same and they join into 192.0.2.128/25. 64 and 128 are neighbours, but 01 and 10 differ in the first bit.",
    },
  },
];
