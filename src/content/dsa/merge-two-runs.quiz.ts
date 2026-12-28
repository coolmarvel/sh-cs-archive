// "합치기: 정렬된 두 줄은 맨 앞끼리만 견준다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-005)
import type { QuizQuestion } from "@/lib/quiz";

export const MERGE_TWO_RUNS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "왼쪽 줄은 4 7 9, 오른쪽 줄은 1 8 입니다. 새 줄로 세 번째에 옮기는 카드는 무엇일까요?",
      en: "The left line is 4 7 9 and the right line is 1 8. Which card is the third to move to the new line?",
    },
    choices: [
      { ko: "4", en: "4" },
      { ko: "9", en: "9" },
      { ko: "7", en: "7" },
      { ko: "8", en: "8" },
    ],
    answer: 2,
    explanation: {
      ko: "4 와 1 에서 1, 4 와 8 에서 4, 7 과 8 에서 7 이 나간다.",
      en: "Between 4 and 1 it is the 1, between 4 and 8 the 4, and between 7 and 8 the 7.",
    },
  },
  {
    prompt: {
      ko: "정렬된 다섯 장과 다섯 장을 합칩니다. 많아야 몇 번 견줄까요?",
      en: "Two sorted lines of five cards each are merged. What is the most comparisons it can take?",
    },
    choices: [
      { ko: "9번", en: "9" },
      { ko: "5번", en: "5" },
      { ko: "10번", en: "10" },
      { ko: "25번", en: "25" },
    ],
    answer: 0,
    explanation: {
      ko: "한 번 견줄 때마다 한 장이 나가고, 마지막 한 장은 견줄 상대가 없다. 그래서 열 장보다 하나 적다.",
      en: "Each comparison sends one card out, and the last card has nothing to be compared with. So it is one less than the ten cards.",
    },
  },
  {
    prompt: {
      ko: "정렬된 100장짜리 두 줄이 있고, 왼쪽 카드는 모두 오른쪽 카드보다 작습니다. 맨 앞끼리 견주며 합치면 몇 번 견줄까요?",
      en: "There are two sorted lines of 100 cards, and every card on the left is smaller than every card on the right. How many comparisons does it take to merge them by their fronts?",
    },
    choices: [
      { ko: "0번", en: "0" },
      { ko: "199번", en: "199" },
      { ko: "10,000번", en: "10,000" },
      { ko: "100번", en: "100" },
    ],
    answer: 3,
    explanation: {
      ko: "왼쪽 백 장이 저마다 오른쪽 맨 앞과 한 번씩 견주고 나간다. 왼쪽이 비면 오른쪽 백 장은 그대로 옮긴다.",
      en: "Each of the 100 cards on the left is compared with the front card on the right once and leaves. Then the left line is empty, and the 100 on the right just move.",
    },
  },
  {
    prompt: {
      ko: "값이 같을 때 오른쪽 줄의 것을 먼저 옮기기로 바꾸면 무엇이 달라질까요?",
      en: "What changes if, for equal values, the one from the right line goes first?",
    },
    choices: [
      { ko: "합친 줄이 정렬되지 않는다", en: "The merged line is no longer sorted" },
      {
        ko: "정렬은 맞지만 같은 것끼리 처음 차례가 지켜지지 않는다",
        en: "It is sorted, but equal values lose their original order",
      },
      { ko: "견주는 횟수가 두 배가 된다", en: "It takes twice as many comparisons" },
      { ko: "옮겨 적을 자리가 필요 없어진다", en: "It no longer needs extra space" },
    ],
    answer: 1,
    explanation: {
      ko: "왼쪽 줄은 처음에 앞에 있던 것들이다. 같은 값에서 오른쪽을 먼저 내보내면 뒤에 있던 것이 앞으로 나온다.",
      en: "The left line holds what came first at the start. If the right one goes first, what was behind ends up in front.",
    },
  },
];
