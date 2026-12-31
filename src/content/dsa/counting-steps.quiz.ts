// "시계 대신 걸음을 센다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const COUNTING_STEPS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "카드 100장에서 가장 큰 것을 이 레슨의 방법으로 찾는다. 몇 번 견주나?",
      en: "You look for the largest of 100 cards with the method of this lesson. How many comparisons does it take?",
    },
    choices: [
      { ko: "50번쯤", en: "About 50" },
      { ko: "99번", en: "99" },
      { ko: "카드가 놓인 차례에 따라 다르다", en: "It depends on the order of the cards" },
      { ko: "200번", en: "200" },
    ],
    answer: 1,
    explanation: {
      ko: "첫 장을 들고 시작해 나머지 99장과 한 번씩 견줍니다. 가장 큰 카드가 앞에 있어도 뒤에 더 큰 것이 없다는 것은 끝까지 봐야 압니다.",
      en: "We start with the first card in hand and compare it with each of the other 99 once. Even if the largest card comes first, only looking at all of them shows that nothing larger follows.",
    },
  },
  {
    prompt: {
      ko: "같은 프로그램에 같은 카드를 넣고 세 배 빠른 컴퓨터에서 돌렸다. 무엇이 달라지나?",
      en: "You run the same program on the same cards, but on a computer three times as fast. What changes?",
    },
    choices: [
      { ko: "견준 횟수만", en: "Only the number of comparisons" },
      { ko: "견준 횟수와 걸린 시간 모두", en: "Both the number of comparisons and the time" },
      { ko: "아무것도 달라지지 않는다", en: "Nothing" },
      { ko: "걸린 시간만", en: "Only the time" },
    ],
    answer: 3,
    explanation: {
      ko: "횟수는 방법과 입력이 정하므로 그대로입니다. 한 번의 값이 줄어들어 시간만 짧아집니다.",
      en: "The method and the input set the count, so it stays the same. Each step costs less, so only the time gets shorter.",
    },
  },
  {
    prompt: {
      ko: "수 2,000,000개에서 가장 큰 것을 찾는 데 3 ms 걸렸다. 같은 컴퓨터에서 같은 방법으로 8,000,000개를 보면 얼마쯤 걸리나?",
      en: "Finding the largest of 2,000,000 numbers took 3 ms. About how long will the same method take for 8,000,000 numbers on the same computer?",
    },
    choices: [
      { ko: "12 ms", en: "12 ms" },
      { ko: "6 ms", en: "6 ms" },
      { ko: "48 ms", en: "48 ms" },
      { ko: "3 ms", en: "3 ms" },
    ],
    answer: 0,
    explanation: {
      ko: "개수가 네 배면 견줌도 네 배쯤이고, 한 번의 값은 거의 그대로입니다. 그래서 시간도 네 배쯤입니다.",
      en: "Four times as many numbers take about four times as many comparisons, and one comparison costs about the same. So the time is about four times as long.",
    },
  },
  {
    prompt: {
      ko: "카드가 몇 장이든 견주는 횟수가 똑같은 두 방법이 있다. 횟수만 보고 말할 수 있는 것은?",
      en: "Two methods make exactly the same number of comparisons, however many cards there are. What can you say from the count alone?",
    },
    choices: [
      { ko: "두 방법은 걸리는 시간도 같다", en: "They take the same time" },
      { ko: "먼저 만들어진 방법이 더 빠르다", en: "The older method is faster" },
      {
        ko: "카드가 늘어날 때 두 방법의 견줌은 똑같이 늘어난다",
        en: "As the cards increase, their comparisons increase in the same way",
      },
      { ko: "둘 다 느린 방법이다", en: "Both methods are slow" },
    ],
    answer: 2,
    explanation: {
      ko: "횟수는 느는 모양을 알려 줍니다. 견줌 하나의 값이 서로 다르면 시간은 다를 수 있으니, 어느 쪽이 빠른지는 재어 봐야 합니다.",
      en: "The count tells how the work grows. One comparison may cost more in one method than in the other, so which one is faster has to be measured.",
    },
  },
];
