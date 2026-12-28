// "힙: 배열 하나에 담은 나무" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-004)
import type { QuizQuestion } from "@/lib/quiz";

export const HEAP_IN_AN_ARRAY_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "번호를 0부터 셀 때 9번 칸의 부모는 몇 번일까요?",
      en: "Counting from 0, which number is the parent of cell number 9?",
    },
    choices: [
      { ko: "3번", en: "Number 3" },
      { ko: "4번", en: "Number 4" },
      { ko: "5번", en: "Number 5" },
      { ko: "8번", en: "Number 8" },
    ],
    answer: 1,
    explanation: {
      ko: "1 을 빼고 2 로 나누면 4 다. 거꾸로 4번의 자식은 9번과 10번이다.",
      en: "Subtract 1 and halve, which gives 4. Checking the other way, the children of number 4 are numbers 9 and 10.",
    },
  },
  {
    prompt: {
      ko: "다음 배열 가운데 부모가 자식보다 크지 않다는 규칙에 어긋나는 것은 무엇일까요?",
      en: "Which of these arrays breaks the rule that no parent is larger than its children?",
    },
    choices: [
      { ko: "1, 3, 2, 7, 4, 5", en: "1, 3, 2, 7, 4, 5" },
      { ko: "1, 2, 3, 4, 5, 6", en: "1, 2, 3, 4, 5, 6" },
      { ko: "2, 2, 2, 2, 2, 2", en: "2, 2, 2, 2, 2, 2" },
      { ko: "1, 3, 2, 2, 4, 5", en: "1, 3, 2, 2, 4, 5" },
    ],
    answer: 3,
    explanation: {
      ko: "3번의 2 가 부모인 1번의 3 보다 작다. 작은 것부터 정렬한 배열이나 값이 모두 같은 배열은 언제나 규칙에 맞다.",
      en: "The 2 at number 3 is smaller than its parent, the 3 at number 1. An array sorted from small to large, or one in which all values are equal, always obeys the rule.",
    },
  },
  {
    prompt: {
      ko: "가장 작은 값이 늘 0번에 있는 까닭은 무엇일까요?",
      en: "Why is the smallest value always at number 0?",
    },
    choices: [
      {
        ko: "맨 위에서 어느 길로 내려가도 값이 작아지지 않기 때문",
        en: "On every way down from the top, the values never get smaller",
      },
      {
        ko: "값을 넣을 때마다 배열을 정렬하기 때문",
        en: "The array is sorted whenever a value is added",
      },
      {
        ko: "가장 먼저 넣은 값이 늘 가장 작기 때문",
        en: "The value added first is always the smallest",
      },
      { ko: "0번 칸을 비워 두기 때문", en: "Cell number 0 is left empty" },
    ],
    answer: 0,
    explanation: {
      ko: "모든 값은 맨 위에서 내려가는 길 위에 있다. 규칙은 이웃한 두 층 사이에만 걸리지만, 층층이 이어져 맨 위가 가장 작아진다.",
      en: "Every value lies on some way down from the top. The rule only links two neighboring levels, but level by level it adds up, and the top is the smallest.",
    },
  },
  {
    prompt: { ko: "힙이 서투른 일은 무엇일까요?", en: "What is a heap poor at?" },
    choices: [
      { ko: "가장 작은 값 보기", en: "Looking at the smallest value" },
      { ko: "새 값 넣기", en: "Adding a new value" },
      { ko: "특정한 값 찾기", en: "Finding a given value" },
      { ko: "가장 작은 값 꺼내기", en: "Taking out the smallest value" },
    ],
    answer: 2,
    explanation: {
      ko: "나란히 있는 자식끼리는 차례가 없어 어느 쪽으로 가야 할지 알 수 없다. 모두 훑어야 할 수도 있다.",
      en: "Two children side by side have no order, so nothing tells you which way to go. You may have to look through everything.",
    },
  },
];
