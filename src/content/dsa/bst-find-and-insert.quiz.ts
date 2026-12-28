// "이진 탐색 트리: 견줄 때마다 한쪽을 버리는 나무" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-009)
import type { QuizQuestion } from "@/lib/quiz";

export const BST_FIND_AND_INSERT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "맨 위가 50, 그 아래가 30 과 70, 30 아래가 20 과 40, 70 아래가 60 과 80 인 나무에서 40 을 찾습니다. 몇 개를 견줄까요?",
      en: "50 is at the top with 30 and 70 below it. Below 30 are 20 and 40, and below 70 are 60 and 80. How many nodes are compared to find 40?",
    },
    choices: [
      { ko: "하나", en: "One" },
      { ko: "둘", en: "Two" },
      { ko: "셋", en: "Three" },
      { ko: "일곱", en: "Seven" },
    ],
    answer: 2,
    explanation: {
      ko: "50 보다 작아 왼쪽, 30 보다 커서 오른쪽, 거기가 40 이다. 50, 30, 40 셋을 견준다.",
      en: "Less than 50, so left. Greater than 30, so right, and there is 40. The nodes compared are 50, 30 and 40.",
    },
  },
  {
    prompt: {
      ko: "같은 나무에 55 를 넣으면 어디에 이어질까요?",
      en: "Where is 55 attached when it is inserted into the same tree?",
    },
    choices: [
      { ko: "60 의 왼쪽", en: "To the left of 60" },
      { ko: "50 의 오른쪽", en: "To the right of 50" },
      { ko: "40 의 오른쪽", en: "To the right of 40" },
      { ko: "70 의 왼쪽", en: "To the left of 70" },
    ],
    answer: 0,
    explanation: {
      ko: "50 의 오른쪽, 70 의 왼쪽으로 가면 60 이 있다. 55 는 60 보다 작고 그 왼쪽이 비어 있다.",
      en: "Right of 50 and left of 70 you come to 60. 55 is less than 60, and the place to its left is empty.",
    },
  },
  {
    prompt: {
      ko: "맨 위가 50, 왼쪽 자식이 30, 30 의 오른쪽 자식이 55 인 나무가 있습니다. 무엇이 잘못되었을까요?",
      en: "A tree has 50 at the top, 30 as its left child, and 55 as the right child of 30. What is wrong?",
    },
    choices: [
      { ko: "30 의 왼쪽이 비어 있다", en: "The place to the left of 30 is empty" },
      { ko: "55 가 부모인 30 보다 크다", en: "55 is greater than its parent, 30" },
      { ko: "잘못된 곳이 없다", en: "Nothing is wrong" },
      {
        ko: "55 가 50 의 왼쪽 아래에 있는데 50 보다 크다",
        en: "55 is below left of 50 although it is greater than 50",
      },
    ],
    answer: 3,
    explanation: {
      ko: "규칙은 자식만이 아니라 아래에 달린 모두에게 걸린다. 이 나무에서 55 를 찾으면 50 의 오른쪽으로 가서 못 찾는다.",
      en: "The rule holds for everything below a node, not just its children. A search for 55 goes right at 50 and misses it.",
    },
  },
  {
    prompt: {
      ko: "나무에 새 값을 넣을 때, 먼저 있던 노드에서 바뀌는 것은 무엇일까요?",
      en: "When a new value goes in, what changes in the nodes that were already there?",
    },
    choices: [
      { ko: "뒤에 있는 노드가 모두 한 칸씩 밀린다", en: "All nodes behind it move by one place" },
      { ko: "부모 하나에 주소 하나가 적힌다", en: "One address is written in one parent" },
      { ko: "맨 위의 노드가 새 값으로 바뀐다", en: "The top node changes to the new value" },
      { ko: "모든 노드의 주소가 바뀐다", en: "The addresses in all nodes change" },
    ],
    answer: 1,
    explanation: {
      ko: "찾다가 멈춘 빈자리가 있던 노드에 새 노드의 주소를 적으면 끝이다.",
      en: "The node with the empty place where the search stopped gets the address of the new node, and that is all.",
    },
  },
];
