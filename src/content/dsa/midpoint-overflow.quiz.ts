// "가운데를 구하다 넘친다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-007)
import type { QuizQuestion } from "@/lib/quiz";

export const MIDPOINT_OVERFLOW_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "8비트 정수(-128 부터 127 까지)로 100 + 50 을 셈해 끝을 넘으면 처음으로 돌아갑니다. 결과는?",
      en: "An 8-bit integer holds -128 to 127 and starts over past the end. What is 100 + 50?",
    },
    choices: [
      { ko: "150", en: "150" },
      { ko: "-106", en: "-106" },
      { ko: "127", en: "127" },
      { ko: "22", en: "22" },
    ],
    answer: 1,
    explanation: {
      ko: "27걸음에 127, 한 걸음 더 가면 -128 이다. 남은 22걸음을 가면 -106 이다.",
      en: "After 27 steps it is at 127, and one more leads to -128. The remaining 22 steps end at -106.",
    },
  },
  {
    prompt: {
      ko: "음수도 담는 32비트 정수로 16억과 18억의 가운데를 넘치지 않게 구하는 식은?",
      en: "The integers have 32 bits and can be negative. Which expression finds the middle of 1.6 billion and 1.8 billion without an overflow?",
    },
    choices: [
      { ko: "(lo + hi) / 2", en: "(lo + hi) / 2" },
      { ko: "(hi + lo) / 2", en: "(hi + lo) / 2" },
      { ko: "lo + (hi - lo) / 2", en: "lo + (hi - lo) / 2" },
      { ko: "(lo + hi + 1) / 2", en: "(lo + hi + 1) / 2" },
    ],
    answer: 2,
    explanation: {
      ko: "차이는 2억, 그 절반은 1억이고 더하면 17억이다. 나머지는 모두 34억쯤 되는 합을 먼저 만든다.",
      en: "The difference is 200 million, half of it 100 million, and the result 1.7 billion. All the others first make a sum of about 3.4 billion.",
    },
  },
  {
    prompt: {
      ko: "(lo + hi) / 2 의 잘못이 작은 배열의 시험에서 드러나지 않는 까닭은?",
      en: "Why do tests with small arrays not reveal what is wrong with (lo + hi) / 2?",
    },
    choices: [
      {
        ko: "번호가 작아 합이 끝을 넘지 않아서",
        en: "The numbers are small, so the sum stays below the end",
      },
      {
        ko: "작은 배열에서는 가운데를 구하지 않아서",
        en: "Small arrays are searched without finding a middle",
      },
      { ko: "작은 배열은 늘 정렬되어 있어서", en: "Small arrays are always sorted" },
      { ko: "시험할 때는 64비트로 바뀌어서", en: "Tests switch to 64 bits" },
    ],
    answer: 0,
    explanation: {
      ko: "칸이 약 10억 7천만 개를 넘어야 생길 수 있다. 그런 배열로 시험하는 일은 드물다.",
      en: "It takes an array of more than about 1.07 billion cells. Hardly anyone tests with one that large.",
    },
  },
  {
    prompt: {
      ko: "두 수의 크기를 a - b 의 부호로 가리는 것이 위험한 까닭은?",
      en: "Why is it risky to compare two numbers by the sign of a - b?",
    },
    choices: [
      { ko: "두 수가 같을 때 답이 없어서", en: "It has no answer when the two are equal" },
      { ko: "빼기가 견주기보다 훨씬 느려서", en: "Subtracting is much slower than comparing" },
      { ko: "음수끼리는 뺄 수 없어서", en: "Two negative numbers cannot be subtracted" },
      {
        ko: "차이가 끝을 넘으면 부호가 뒤집혀서",
        en: "The sign flips if the difference passes the end",
      },
    ],
    answer: 3,
    explanation: {
      ko: "큰 양수에서 큰 음수를 빼면 차이가 담기지 않아 음수로 나온다. 더 큰 쪽을 작다고 답한다.",
      en: "A large positive number minus a large negative one does not fit and comes out negative. The greater one is then called less.",
    },
  },
];
