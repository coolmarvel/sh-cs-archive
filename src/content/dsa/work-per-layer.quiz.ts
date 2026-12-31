// "나누어 푸는 일은 층마다 더한다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WORK_PER_LAYER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "크기 1,024 인 문제를 반으로 나누어 둘 다 풀고, 크기가 1 이 될 때까지 되풀이한다. 문제마다 크기만큼 걸음이 든다. 걸음은 모두 몇인가?",
      en: "A problem of size 1,024 is split in half and both halves are solved, over and over until the size is 1. Every problem takes as many steps as its size. How many steps is that in all?",
    },
    choices: [
      { ko: "2,047", en: "2,047" },
      { ko: "11,264", en: "11,264" },
      { ko: "1,048,576", en: "1,048,576" },
      { ko: "1,024", en: "1,024" },
    ],
    answer: 1,
    explanation: {
      ko: "1,024 를 열 번 나누면 1 이라 층은 맨 위까지 열하나입니다. 층마다 합이 1,024 이니 11 을 곱하면 11,264 입니다.",
      en: "Halving 1,024 ten times gives 1, so with the top one there are eleven layers. Each adds up to 1,024, and eleven times that is 11,264.",
    },
  },
  {
    prompt: {
      ko: "같은 문제를 반으로 나누어 한쪽만 푼다. 이번에도 문제마다 크기만큼 걸음이 든다. 걸음은 모두 몇인가?",
      en: "Now the same problem is split in half and only one side is solved. Again every problem takes as many steps as its size. How many steps is that in all?",
    },
    choices: [
      { ko: "11", en: "11" },
      { ko: "11,264", en: "11,264" },
      { ko: "2,047", en: "2,047" },
      { ko: "512", en: "512" },
    ],
    answer: 2,
    explanation: {
      ko: "1,024 + 512 + 256 으로 이어져 1 까지 더하면 2,047 입니다. 맨 위층의 두 배에서 하나 모자랍니다.",
      en: "1,024 + 512 + 256 and so on down to 1 makes 2,047, one less than twice the top layer.",
    },
  },
  {
    prompt: {
      ko: "크기가 3분의 1 인 문제 셋으로 나누어 셋 다 푼다. 나누고 합치는 데 크기만큼 든다. 가장 바짝 적은 빅오는?",
      en: "A problem is split into three of a third of its size, and all three are solved. Splitting and joining takes as many steps as the size. What is the tightest big O?",
    },
    choices: [
      { ko: "O(n log n)", en: "O(n log n)" },
      { ko: "O(n)", en: "O(n)" },
      { ko: "O(n³)", en: "O(n³)" },
      { ko: "O(log n)", en: "O(log n)" },
    ],
    answer: 0,
    explanation: {
      ko: "3 ÷ 3 은 1 이라 층마다 합이 n 으로 같습니다. 층의 수는 log n 모양이니 둘을 곱합니다. 둘로 나누든 셋으로 나누든 느는 모양은 같습니다.",
      en: "3 ÷ 3 is 1, so every layer adds up to n. The number of layers grows like log n, and we multiply the two. Splitting in two or in three, it grows in the same way.",
    },
  },
  {
    prompt: {
      ko: "한 층 내려갈 때마다 걸음의 합이 두 배가 되는 방법이 있다. 가장 먼저 줄여야 할 것은?",
      en: "In some method, the sum of steps doubles with every layer down. What should be cut down first?",
    },
    choices: [
      {
        ko: "맨 위층에서 답을 합치는 걸음",
        en: "The steps for joining the answers in the top layer",
      },
      { ko: "맨 위 두 층을 나누는 걸음", en: "The steps for splitting in the top two layers" },
      { ko: "답을 보여 주는 걸음", en: "The steps for showing the answer" },
      {
        ko: "한 번 나눌 때 풀어야 하는 문제의 수",
        en: "The number of problems to solve at each split",
      },
    ],
    answer: 3,
    explanation: {
      ko: "걸음은 거의 다 맨 아래쪽에 있고, 거기 문제가 몇 개나 되는지는 나눌 때마다 푸는 수가 정합니다. 위쪽 층을 줄여도 전체는 거의 그대로입니다.",
      en: "Nearly all the steps are near the bottom, and how many problems end up there depends on how many are solved at each split. Trimming the upper layers hardly changes the total.",
    },
  },
];
