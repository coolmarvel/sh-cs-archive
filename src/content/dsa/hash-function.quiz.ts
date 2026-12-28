// "해시 함수: 고르게 흩어야 빠르다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-006)
import type { QuizQuestion } from "@/lib/quiz";

export const HASH_FUNCTION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "해시 함수가 반드시 지켜야 하는 것은 무엇일까요?",
      en: "What must a hash function always do?",
    },
    choices: [
      { ko: "다른 키에는 늘 다른 수를 준다", en: "Give different numbers for different keys" },
      { ko: "큰 키에는 큰 수를 준다", en: "Give larger numbers for larger keys" },
      { ko: "늘 소수를 준다", en: "Give a prime number" },
      { ko: "같은 키에는 늘 같은 수를 준다", en: "Give the same number for the same key" },
    ],
    answer: 3,
    explanation: {
      ko: "같은 키에 다른 수를 주면 넣은 키를 찾을 수 없다. 다른 키에 다른 수를 주면 좋지만, 있을 수 있는 키가 수보다 많으면 늘 그럴 수는 없다.",
      en: "If the same key gave different numbers, it could not be found again. Different numbers for different keys would be nice, but with more possible keys than numbers, it cannot always be so.",
    },
  },
  {
    prompt: {
      ko: "글자 번호를 더하기만 하는 해시로는 가릴 수 없는 짝은 무엇일까요?",
      en: "Which pair cannot be told apart by a hash that only adds the letter numbers?",
    },
    choices: [
      { ko: "stop 과 stops", en: "stop and stops" },
      { ko: "stop 과 spot", en: "stop and spot" },
      { ko: "pear 와 bear", en: "pear and bear" },
      { ko: "a 와 aa", en: "a and aa" },
    ],
    answer: 1,
    explanation: {
      ko: "stop 과 spot 은 글자가 같고 차례만 다르다. 더하면 둘 다 70 이다. 앞의 수에 곱하면서 더하면 갈라진다.",
      en: "stop and spot have the same letters in a different order, so both add up to 70. Multiplying before each addition tells them apart.",
    },
  },
  {
    prompt: {
      ko: "키가 모두 100 의 배수입니다. 키를 그대로 칸의 수로 나눈다면, 칸을 몇 개로 잡는 것이 가장 나쁠까요?",
      en: "All keys are multiples of 100, and they are divided by the number of cells as they are. Which number of cells is the worst?",
    },
    choices: [
      { ko: "100개", en: "100" },
      { ko: "101개", en: "101" },
      { ko: "103개", en: "103" },
      { ko: "107개", en: "107" },
    ],
    answer: 0,
    explanation: {
      ko: "100 으로 나누면 나머지가 모두 0 이라 한 칸에 몰린다. 다른 세 수는 100 과 함께 나누어지는 수가 1 뿐인 소수라서 고루 흩어진다.",
      en: "Divided by 100, every key leaves 0, so all of them pile up in one cell. The other three are primes that share no divisor with 100 but 1, so the keys spread out.",
    },
  },
  {
    prompt: {
      ko: "칸의 수가 2의 거듭제곱일 때 나누기 전에 한 번 더 섞는 까닭은 무엇일까요?",
      en: "Why is there one more round of mixing when the number of cells is a power of 2?",
    },
    choices: [
      { ko: "섞으면 충돌이 하나도 생기지 않아서", en: "Mixing rules out every collision" },
      { ko: "2의 거듭제곱으로는 나눌 수 없어서", en: "Nothing can be divided by a power of 2" },
      {
        ko: "나머지가 아래쪽 비트 몇 개로만 정해져서",
        en: "The remainder depends on just a few low bits",
      },
      { ko: "섞지 않으면 나머지가 음수가 되어서", en: "Without it the remainder is negative" },
    ],
    answer: 2,
    explanation: {
      ko: "8 로 나눈 나머지는 이진수의 아래 세 자리다. 윗자리만 다른 키는 모두 같은 칸을 받는다. 먼저 섞어 두면 윗자리의 차이가 칸 번호에도 드러난다.",
      en: "The remainder of dividing by 8 is the lowest three binary digits. Keys that differ only in higher digits all get the same cell. Mixing first lets those differences show in the cell number.",
    },
  },
];
