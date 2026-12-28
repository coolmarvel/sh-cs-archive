// "병합 정렬: 하나짜리 줄부터 두 배씩 합친다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-005)
import type { QuizQuestion } from "@/lib/quiz";

export const MERGE_SORT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "카드가 1,024장에서 2,048장으로 늘었습니다. 합치는 층은 몇 개 늘까요?",
      en: "The cards go up from 1,024 to 2,048. How many more levels of merging are there?",
    },
    choices: [
      { ko: "하나", en: "One" },
      { ko: "둘", en: "Two" },
      { ko: "열", en: "Ten" },
      { ko: "1,024", en: "1,024" },
    ],
    answer: 0,
    explanation: {
      ko: "줄의 길이가 층마다 두 배가 된다. 1,024장짜리 줄 둘을 한 번 더 합치면 2,048장이다.",
      en: "The lines double in length on every level. Merging two lines of 1,024 once more makes 2,048.",
    },
  },
  {
    prompt: {
      ko: "5 2 4 6 1 3 을 한 장짜리 줄에서 시작해 옆끼리 합칩니다. 한 층을 합친 모습은 어느 것일까요?",
      en: "Starting with lines of one card, the neighbors in 5 2 4 6 1 3 are merged. What does it look like after one level?",
    },
    choices: [
      { ko: "1 2 / 3 4 / 5 6", en: "1 2 / 3 4 / 5 6" },
      { ko: "2 4 5 / 1 3 6", en: "2 4 5 / 1 3 6" },
      { ko: "5 2 / 4 6 / 1 3", en: "5 2 / 4 6 / 1 3" },
      { ko: "2 5 / 4 6 / 1 3", en: "2 5 / 4 6 / 1 3" },
    ],
    answer: 3,
    explanation: {
      ko: "옆에 있는 둘씩만 합친다. 5 와 2 는 2 5 가 되고, 4 6 과 1 3 은 이미 맞는 차례다.",
      en: "Only pairs of neighbors are merged. 5 and 2 become 2 5, while 4 6 and 1 3 are in order already.",
    },
  },
  {
    prompt: {
      ko: "배열을 병합 정렬할 때 왜 옮겨 적을 자리가 더 들까요?",
      en: "Why does merge sort need extra space when it sorts an array?",
    },
    choices: [
      {
        ko: "카드마다 번호를 적어 두어야 해서",
        en: "Every card needs a number written next to it",
      },
      {
        ko: "제자리에 바로 적으면 아직 안 읽은 카드를 덮어쓸 수 있어서",
        en: "Writing in place could overwrite cards that have not been read yet",
      },
      { ko: "층마다 카드가 두 배로 늘어서", en: "The number of cards doubles on every level" },
      {
        ko: "견준 결과를 모두 적어 두어야 해서",
        en: "All results of the comparisons have to be kept",
      },
    ],
    answer: 1,
    explanation: {
      ko: "뒤 토막의 카드가 먼저 나가면 앞 토막의 자리에 적힌다. 거기 있던 카드를 따로 옮겨 두지 않으면 사라진다.",
      en: "When a card from the back part goes first, it is written where the front part is. The card that was there would be lost unless it was copied elsewhere.",
    },
  },
  {
    prompt: {
      ko: "이미 정렬된 백만 장을 건너뛰기 없이 병합 정렬합니다. 섞인 백만 장일 때와 견주면 어떨까요?",
      en: "A million cards that are already sorted go through merge sort without any skipping. How does that compare with a million shuffled cards?",
    },
    choices: [
      { ko: "한 층만 합치면 끝난다", en: "It is done after one level" },
      { ko: "견주는 횟수가 훨씬 늘어난다", en: "It takes far more comparisons" },
      {
        ko: "층의 수는 같고 견주는 횟수는 반쯤이다",
        en: "It has the same levels and about half the comparisons",
      },
      { ko: "한 번도 견주지 않는다", en: "It makes no comparisons at all" },
    ],
    answer: 2,
    explanation: {
      ko: "층은 장수로만 정해진다. 합칠 때마다 왼쪽 줄이 먼저 비어 반쯤만 견주고, 나머지는 그대로 옮긴다.",
      en: "The levels depend only on the number of cards. In each merge the left line empties first, so only about half the cards are compared and the rest just move.",
    },
  },
];
