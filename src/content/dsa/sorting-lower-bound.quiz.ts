// "견주기의 한계: n log n 보다 적게는 못 한다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-005)
import type { QuizQuestion } from "@/lib/quiz";

export const SORTING_LOWER_BOUND_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "'예' 와 '아니오' 로만 답하는 물음을 다섯 번 합니다. 많아야 몇 가지를 가릴 수 있을까요?",
      en: "You ask five questions that can only be answered with yes or no. How many cases can you tell apart at most?",
    },
    choices: [
      { ko: "10", en: "10" },
      { ko: "25", en: "25" },
      { ko: "120", en: "120" },
      { ko: "32", en: "32" },
    ],
    answer: 3,
    explanation: {
      ko: "물음 하나마다 많아야 두 배가 된다. 2, 4, 8, 16, 32 다.",
      en: "Each question at most doubles the number: 2, 4, 8, 16, 32.",
    },
  },
  {
    prompt: {
      ko: "서로 다른 다섯 장이 놓일 수 있는 차례는 120가지입니다. 견주기만 하는 정렬은 가장 나쁠 때 적어도 몇 번 견줄까요?",
      en: "Five different cards can be lined up in 120 ways. In the worst case, how many comparisons does a sort that only compares need at least?",
    },
    choices: [
      { ko: "5번", en: "5" },
      { ko: "6번", en: "6" },
      { ko: "7번", en: "7" },
      { ko: "10번", en: "10" },
    ],
    answer: 2,
    explanation: {
      ko: "여섯 번이면 64가지까지만 가린다. 일곱 번이면 128가지라 120가지를 가릴 수 있다. 다섯 장은 실제로 일곱 번에 되는 방법이 있다.",
      en: "Six comparisons tell only 64 cases apart. Seven tell 128 apart, which covers 120. For five cards there really is a method that needs no more than seven.",
    },
  },
  {
    prompt: {
      ko: "누가 견주기만으로 어떤 천 장이든 5,000번 안에 정렬하는 방법을 찾았다고 합니다. 이 말은 어떨까요?",
      en: "Someone claims to have a method that sorts any thousand cards with at most 5,000 comparisons and nothing else. What do you make of it?",
    },
    choices: [
      {
        ko: "틀렸다. 5,000번의 답으로는 모든 차례를 가릴 수 없다",
        en: "It is wrong. 5,000 answers cannot tell all the orders apart",
      },
      {
        ko: "맞을 수 있다. 아직 아무도 찾지 못했을 뿐이다",
        en: "It may be right. Nobody had found such a method yet",
      },
      { ko: "맞다. 병합 정렬이 그런 방법이다", en: "It is right. Merge sort is such a method" },
      { ko: "맞다. 삽입 정렬이 그런 방법이다", en: "It is right. Insertion sort is such a method" },
    ],
    answer: 0,
    explanation: {
      ko: "천 장은 가장 나쁠 때 적어도 8,530번이 필요하다. 방법을 못 찾은 것이 아니라, 있을 수 없다는 것이 밝혀져 있다.",
      en: "A thousand cards need at least 8,530 comparisons in the worst case. It is not that nobody has found a way. It has been shown that there cannot be one.",
    },
  },
  {
    prompt: {
      ko: "이 한계에 매이지 않는 정렬은 어느 것일까요?",
      en: "Which of these is not bound by the limit?",
    },
    choices: [
      { ko: "힙 정렬", en: "Heapsort" },
      {
        ko: "값마다 몇 장인지 세어서 놓는 정렬",
        en: "Counting how many cards there are of each value and placing them",
      },
      { ko: "퀵 정렬", en: "Quicksort" },
      {
        ko: "이진 탐색으로 자리를 찾는 삽입 정렬",
        en: "Insertion sort that finds the place with a binary search",
      },
    ],
    answer: 1,
    explanation: {
      ko: "세어서 놓는 정렬은 카드끼리 견주지 않고 값으로 칸을 정한다. 나머지는 모두 둘을 견준 답만으로 차례를 정한다.",
      en: "Counting does not compare cards with each other. The value decides the cell. The other three get the order only from comparing two cards at a time.",
    },
  },
];
