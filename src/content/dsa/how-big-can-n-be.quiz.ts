// "1초 안에 다룰 수 있는 n" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const HOW_BIG_CAN_N_BE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "1초에 10억 걸음을 걷는 컴퓨터에서 n² 걸음짜리 방법으로 n 이 200,000 인 자료를 다룬다. 얼마쯤 걸리나?",
      en: "On a computer that takes a billion steps a second, a method that needs n² steps handles data with n at 200,000. About how long does it take?",
    },
    choices: [
      { ko: "0.2 ms", en: "0.2 ms" },
      { ko: "0.4초", en: "0.4 seconds" },
      { ko: "40초", en: "40 seconds" },
      { ko: "4시간", en: "4 hours" },
    ],
    answer: 2,
    explanation: {
      ko: "200,000 을 제곱하면 400억이고, 10억으로 나누면 40초입니다. 0.2 ms 는 n 걸음일 때의 시간입니다.",
      en: "200,000 squared is 40 billion, and divided by a billion that is 40 seconds. 0.2 ms is the time for n steps.",
    },
  },
  {
    prompt: {
      ko: "n² 걸음짜리 방법을 그대로 두고 컴퓨터만 100배 빠른 것으로 바꿨다. 같은 시간에 다룰 수 있는 n 은?",
      en: "You keep a method that takes n² steps and only switch to a computer 100 times as fast. How large an n can you handle in the same time?",
    },
    choices: [
      { ko: "10배가 된다", en: "10 times as large" },
      { ko: "100배가 된다", en: "100 times as large" },
      { ko: "두 배가 된다", en: "Twice as large" },
      { ko: "그대로다", en: "The same as before" },
    ],
    answer: 0,
    explanation: {
      ko: "n 이 10배면 걸음이 100배입니다. 빨라진 몫이 여기서 다 쓰입니다. n 걸음짜리 방법이었다면 100배가 됐을 것입니다.",
      en: "Ten times the n means 100 times the steps, and that uses up all the extra speed. With a method of n steps it would have been 100 times as large.",
    },
  },
  {
    prompt: {
      ko: "n 이 25 를 넘지 않는 문제가 있다. 고를지 말지 모든 경우를 따져 보는 2ⁿ 방법을 써도 되나?",
      en: "In some problem n never goes past 25. Is it all right to use a 2ⁿ method that tries every case of taking or leaving?",
    },
    choices: [
      { ko: "안 된다. 2ⁿ 은 언제나 끝나지 않는다", en: "No, 2ⁿ never comes to an end" },
      { ko: "된다. 2ⁿ 은 n² 보다 적다", en: "Yes, 2ⁿ is less than n²" },
      { ko: "안 된다. n 이 12 를 넘었다", en: "No, n is more than 12" },
      {
        ko: "된다. 3천만 걸음 남짓이면 금방이다",
        en: "Yes, a bit over 30 million steps are over at once",
      },
    ],
    answer: 3,
    explanation: {
      ko: "2 를 스물다섯 번 곱하면 33,554,432 입니다. 10억 걸음의 30분의 1 쯤입니다. 하지만 n 이 다섯 늘 때마다 32배가 되니 n 이 정말 25 를 넘지 않는지 확인합니다. 12 는 n! 의 한계입니다.",
      en: "25 twos multiplied together make 33,554,432, about a thirtieth of a billion. But every five more in n means 32 times as much, so make sure that n really never goes past 25. 12 is the limit for n!.",
    },
  },
  {
    prompt: {
      ko: "n 이 5,000,000 까지 올 수 있고 1초 안에 끝나야 한다. 가장 먼저 버릴 수 있는 생각은?",
      en: "n can go up to 5,000,000 and the work has to be over within a second. Which idea can you drop right away?",
    },
    choices: [
      { ko: "정렬한 다음 한 번 훑는다", en: "Sort, then go through once" },
      { ko: "모든 짝을 견준다", en: "Compare every pair" },
      { ko: "처음부터 끝까지 두 번 훑는다", en: "Go through from start to end twice" },
      { ko: "정렬된 줄에서 이진 탐색을 한다", en: "Do a binary search in a sorted row" },
    ],
    answer: 1,
    explanation: {
      ko: "짝은 12조 개가 넘어서 세 시간 넘게 걸립니다. 나머지는 많아야 n log n 모양이라 1억 걸음 남짓입니다.",
      en: "There are more than 12 trillion pairs, which would take over three hours. The others are n log n at most, a bit over 100 million steps.",
    },
  },
];
