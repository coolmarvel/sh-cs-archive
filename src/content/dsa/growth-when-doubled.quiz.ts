// "두 배로 늘리면 일은 몇 배가 되나" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const GROWTH_WHEN_DOUBLED_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "걸음이 n² 모양인 프로그램이 카드 10,000장에 2초 걸렸다. 30,000장이면 얼마쯤 걸리나?",
      en: "A program whose steps grow like n² takes 2 seconds for 10,000 cards. About how long will 30,000 cards take?",
    },
    choices: [
      { ko: "4초", en: "4 seconds" },
      { ko: "6초", en: "6 seconds" },
      { ko: "8초", en: "8 seconds" },
      { ko: "18초", en: "18 seconds" },
    ],
    answer: 3,
    explanation: {
      ko: "카드가 세 배면 가로와 세로가 모두 세 배라 일은 아홉 배입니다. 2초의 아홉 배는 18초입니다.",
      en: "With three times the cards, both the width and the height are three times as long, so the work is nine times as much. Nine times 2 seconds is 18 seconds.",
    },
  },
  {
    prompt: {
      ko: "입력을 두 배씩 늘리며 재니 50 ms, 201 ms, 798 ms, 3,205 ms 였다. 어느 모양에 가장 가까운가?",
      en: "Doubling the input each time, you measure 50 ms, 201 ms, 798 ms and 3,205 ms. Which shape fits best?",
    },
    choices: [
      { ko: "log n", en: "log n" },
      { ko: "n", en: "n" },
      { ko: "n²", en: "n²" },
      { ko: "n log n", en: "n log n" },
    ],
    answer: 2,
    explanation: {
      ko: "두 배로 늘릴 때마다 시간이 네 배쯤 됩니다. 두 배에 네 배는 n² 모양입니다.",
      en: "Every time the input doubles, the time becomes about four times as long. Twice the input and four times the time is the shape n².",
    },
  },
  {
    prompt: {
      ko: "걸음이 log n 모양인 방법이 있다. n 이 1,000,000 에서 2,000,000 으로 늘면 걸음은 어떻게 되나?",
      en: "The steps of a method grow like log n. What happens to them when n goes from 1,000,000 to 2,000,000?",
    },
    choices: [
      { ko: "한 걸음쯤 는다", en: "About one step is added" },
      { ko: "두 배가 된다", en: "They double" },
      { ko: "1,000,000 걸음이 는다", en: "1,000,000 steps are added" },
      { ko: "조금도 늘지 않는다", en: "Nothing is added at all" },
    ],
    answer: 0,
    explanation: {
      ko: "n 이 두 배가 될 때마다 반으로 나누는 일이 한 번 늘어날 뿐입니다. n 이 얼마나 크든 그렇습니다.",
      en: "Each time n doubles, there is just one more halving to do. That holds no matter how large n is.",
    },
  },
  {
    prompt: {
      ko: "카드 20장과 40장으로 재니 시간이 2.6배였다. 이것만 보고 모양을 정해도 되나?",
      en: "You measure with 20 cards and with 40 cards, and the second time is 2.6 times as long. Can you decide on the shape from this alone?",
    },
    choices: [
      {
        ko: "된다. 두 배 남짓이니 n log n 이다",
        en: "Yes. A little more than twice means n log n",
      },
      {
        ko: "안 된다. 배수가 자리를 잡을 때까지 더 늘려 재어 본다",
        en: "No. Keep doubling and measuring until the factor settles",
      },
      { ko: "된다. 세 배에 못 미치니 n 이다", en: "Yes. It is less than three times, so it is n" },
      {
        ko: "안 된다. 시간을 재서는 모양을 알 수 없다",
        en: "No. Measuring times never tells you the shape",
      },
    ],
    answer: 1,
    explanation: {
      ko: "입력이 작으면 카드마다 한 번씩만 하는 일의 몫이 커서 배수가 작게 나옵니다. 레슨의 삽입 정렬도 40장에서는 2.6배였지만 20,480장에서는 네 배였습니다.",
      en: "With a small input, work done only once per card makes up a large part, and the factor comes out too small. The insertion sort in this lesson gave 2.6 at 40 cards but 4.0 at 20,480.",
    },
  },
];
