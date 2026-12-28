// "높이: 넣은 차례가 모양을 정한다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-009)
import type { QuizQuestion } from "@/lib/quiz";

export const TREE_HEIGHT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "빈 이진 탐색 트리에 1 부터 7 까지를 작은 것부터 차례로 넣으면 높이는 얼마일까요?",
      en: "The values 1 to 7 go into an empty binary search tree, smallest first. What is the height?",
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "4", en: "4" },
      { ko: "7", en: "7" },
      { ko: "8", en: "8" },
    ],
    answer: 2,
    explanation: {
      ko: "새 값이 늘 가장 커서 오른쪽 아래로만 이어진다. 한 층에 하나씩, 일곱 층이다.",
      en: "Each new value is the greatest so far, so it only grows down to the right: seven levels with one value each.",
    },
  },
  {
    prompt: {
      ko: "값 열다섯 개를 담는 이진 탐색 트리는 가장 낮으면 몇 층일까요?",
      en: "What is the lowest possible height of a binary search tree with fifteen values?",
    },
    choices: [
      { ko: "4", en: "4" },
      { ko: "5", en: "5" },
      { ko: "8", en: "8" },
      { ko: "15", en: "15" },
    ],
    answer: 0,
    explanation: {
      ko: "층마다 1, 2, 4, 8 개가 들어가 네 층이 꽉 차면 모두 15 개다.",
      en: "The levels take 1, 2, 4 and 8, so four full levels hold exactly 15.",
    },
  },
  {
    prompt: {
      ko: "1 부터 7 까지를 넣어 높이가 3 인 나무를 만들려고 합니다. 어떤 차례로 넣어야 할까요?",
      en: "You want a tree of height 3 from the values 1 to 7. In which order should they go in?",
    },
    choices: [
      { ko: "1 7 2 6 3 5 4", en: "1 7 2 6 3 5 4" },
      { ko: "7 6 5 4 3 2 1", en: "7 6 5 4 3 2 1" },
      { ko: "1 2 3 4 5 6 7", en: "1 2 3 4 5 6 7" },
      { ko: "4 2 6 1 3 5 7", en: "4 2 6 1 3 5 7" },
    ],
    answer: 3,
    explanation: {
      ko: "높이가 3 이 되려면 가운데 값 4 가 맨 먼저 들어가야 한다. 나머지 셋은 모두 갈림길이 없는 한 줄이 된다.",
      en: "For a height of 3, the middle value, 4, has to go in first. The other three all give a line without a single fork.",
    },
  },
  {
    prompt: {
      ko: "번호가 계속 커지는 주문을, 모양을 고치지 않는 이진 탐색 트리에 번호로 넣습니다. 주문이 쌓이면 어떻게 될까요?",
      en: "Orders with ever growing numbers go into a binary search tree that never corrects its shape. What happens as they pile up?",
    },
    choices: [
      {
        ko: "층이 천천히 늘어 거의 느려지지 않는다",
        en: "Levels grow slowly, so it hardly gets slower",
      },
      {
        ko: "새 주문을 넣을 때마다 앞의 주문을 모두 지나간다",
        en: "Each new order passes all the ones before it",
      },
      { ko: "정렬된 자료라서 가장 빠른 나무가 된다", en: "Sorted data makes the fastest tree" },
      { ko: "같은 자리에 겹쳐 앞의 주문이 지워진다", en: "Orders overwrite each other" },
    ],
    answer: 1,
    explanation: {
      ko: "늘 가장 큰 값이 들어와 한 줄이 된다. 넣기도 찾기도 값의 수에 비례해 느려진다.",
      en: "The greatest value comes every time, so the tree is a line. Inserting and finding slow down in proportion to the number of values.",
    },
  },
];
