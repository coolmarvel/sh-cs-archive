// "빅오 표기: 끝에 남는 것만 적는다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const BIG_O_NOTATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "어떤 방법의 걸음이 5n + 3n² + 1,000 이다. 규칙 둘대로 적으면?",
      en: "A method takes 5n + 3n² + 1,000 steps. What do the two rules turn this into?",
    },
    choices: [
      { ko: "O(5n)", en: "O(5n)" },
      { ko: "O(n)", en: "O(n)" },
      { ko: "O(1,000)", en: "O(1,000)" },
      { ko: "O(n²)", en: "O(n²)" },
    ],
    answer: 3,
    explanation: {
      ko: "적힌 차례와 상관없이 가장 빨리 느는 항은 3n² 입니다. 앞의 3 까지 떼면 O(n²) 입니다. n 이 작을 때 1,000 이 가장 커 보여도 결과는 같습니다.",
      en: "Whatever order they are written in, 3n² is the term that grows fastest. Drop the 3 and it is O(n²). That 1,000 looks largest while n is small makes no difference.",
    },
  },
  {
    prompt: {
      ko: "한 방법은 O(n), 다른 방법은 O(n²) 이다. n 이 20 일 때 어느 쪽이 빠른가?",
      en: "One method is O(n) and another is O(n²). Which one is faster when n is 20?",
    },
    choices: [
      { ko: "O(n) 쪽이 언제나 빠르다", en: "The O(n) one, always" },
      { ko: "이것만으로는 알 수 없다", en: "You cannot tell from this alone" },
      { ko: "O(n²) 쪽이 언제나 빠르다", en: "The O(n²) one, always" },
      { ko: "둘의 시간이 같다", en: "They take the same time" },
    ],
    answer: 1,
    explanation: {
      ko: "빅오는 앞에 곱한 수를 떼어 버린 표기라 작은 n 의 빠르기는 말해 주지 않습니다. 장면의 A 와 B 도 n 이 100 보다 작으면 O(n²) 인 B 가 앞섰습니다.",
      en: "Big O has dropped the numbers in front, so it says nothing about speed at a small n. In the scene too, B, which is O(n²), was ahead as long as n was below 100.",
    },
  },
  {
    prompt: {
      ko: "'이 방법의 걸음은 O(n²) 이다' 라는 말이 약속하는 것은?",
      en: "What does it promise to say that the steps of a method are O(n²)?",
    },
    choices: [
      {
        ko: "n 이 어느 크기부터는 걸음이 n² 의 몇 배를 넘지 않는다",
        en: "From some size of n on, the steps never go past some multiple of n²",
      },
      { ko: "걸음이 정확히 n² 번이다", en: "It takes exactly n² steps" },
      {
        ko: "n 이 얼마든 걸음이 n² 번보다 적다",
        en: "Whatever n is, it takes fewer than n² steps",
      },
      { ko: "걸음이 적어도 n² 번은 된다", en: "It takes at least n² steps" },
    ],
    answer: 0,
    explanation: {
      ko: "몇 배인지와 어디부터인지를 골라도 된다는 것이 핵심입니다. 적어도 이만큼은 된다는 약속은 Ω 로 적습니다.",
      en: "The point is that you may choose the multiple and where it starts. A promise of at least so many steps is written with Ω.",
    },
  },
  {
    prompt: {
      ko: "어떤 일이 O(1) 이라고 한다. 옳은 설명은?",
      en: "Some piece of work is said to be O(1). Which description is right?",
    },
    choices: [
      { ko: "딱 한 걸음에 끝난다", en: "It is over in exactly one step" },
      { ko: "다른 어떤 방법보다 빠르다", en: "It is faster than any other method" },
      {
        ko: "n 이 커져도 걸음이 어느 수를 넘지 않는다",
        en: "However large n gets, the steps stay below some fixed number",
      },
      { ko: "n 이 1 일 때만 쓸 수 있다", en: "It can only be used when n is 1" },
    ],
    answer: 2,
    explanation: {
      ko: "일곱 걸음이든 백 걸음이든 n 과 함께 늘지 않으면 O(1) 입니다. 그 걸음 하나하나가 느리면 시간은 오래 걸릴 수도 있습니다.",
      en: "Seven steps or a hundred, it is O(1) as long as they do not grow with n. If each of those steps is slow, it can still take a long time.",
    },
  },
];
