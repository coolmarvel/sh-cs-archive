// "지우기: 자식이 둘이면 다음 값이 자리를 잇는다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-009)
import type { QuizQuestion } from "@/lib/quiz";

export const BST_DELETE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "자식이 하나인 노드를 빼는 가장 간단한 방법은 무엇일까요?",
      en: "What is the simplest way to take out a node with one child?",
    },
    choices: [
      { ko: "아래에 달린 것도 모두 뺀다", en: "Take out everything below it as well" },
      { ko: "나무를 처음부터 다시 만든다", en: "Build the tree again from scratch" },
      { ko: "다음 값을 찾아 베껴 온다", en: "Find the next value and copy it in" },
      {
        ko: "부모가 그 자식을 바로 가리키게 한다",
        en: "Let its parent point straight at that child",
      },
    ],
    answer: 3,
    explanation: {
      ko: "그 자식과 아래에 달린 것은 이미 부모의 같은 쪽 아래에 있었다. 바로 이어도 규칙이 지켜진다.",
      en: "The child and all below it were on that side of the parent already, so linking it directly keeps the rule.",
    },
  },
  {
    prompt: {
      ko: "맨 위가 50, 왼쪽에 30, 오른쪽에 70 이 있고 70 아래에 60 과 80 이 있습니다. 50 의 자리에 올 수 있는 값은 무엇일까요?",
      en: "50 is at the top, with 30 on its left and 70 on its right. Below 70 are 60 and 80. Which values can take the place of 50?",
    },
    choices: [
      { ko: "30 이나 60", en: "30 or 60" },
      { ko: "70 만", en: "Only 70" },
      { ko: "30 이나 70", en: "30 or 70" },
      { ko: "아무 값이나", en: "Any of them" },
    ],
    answer: 0,
    explanation: {
      ko: "왼쪽에서 가장 큰 30 과 오른쪽에서 가장 작은 60 만 양쪽 모두와 차례가 맞는다. 70 이 오면 60 이 오른쪽에 남아 어긋난다.",
      en: "Only 30, the greatest on the left, and 60, the smallest on the right, fit both sides. With 70, the 60 would be left on the wrong side.",
    },
  },
  {
    prompt: {
      ko: "오른쪽에서 가장 작은 노드에 왼쪽 자식이 없는 까닭은 무엇일까요?",
      en: "Why does the smallest node on the right side have no left child?",
    },
    choices: [
      { ko: "맨 아래층에만 있기 때문", en: "It is always on the lowest level" },
      { ko: "오른쪽 자식만 두기로 정했기 때문", en: "By agreement it only has right children" },
      {
        ko: "왼쪽 자식이 있다면 그쪽이 더 작기 때문",
        en: "A left child would be smaller still",
      },
      { ko: "빼기 전에 미리 떼어 두었기 때문", en: "It was removed beforehand" },
    ],
    answer: 2,
    explanation: {
      ko: "왼쪽에 무언가 있다면 그것이 가장 작은 값이었을 것이다. 그래서 이 노드를 빼는 일은 늘 쉬운 경우다.",
      en: "If there were anything on its left, that would be the smallest. So taking out this node is always an easy case.",
    },
  },
  {
    prompt: {
      ko: "다음 값을 베껴 오는 방법으로 50 을 뺐습니다. 나무에서 실제로 빠진 노드는 어느 것일까요?",
      en: "50 was taken out by copying in the next value. Which node has really left the tree?",
    },
    choices: [
      { ko: "50 이 있던 노드", en: "The node that held 50" },
      { ko: "다음 값이 있던 노드", en: "The node that held the next value" },
      { ko: "50 의 부모", en: "The parent of 50" },
      { ko: "빠진 노드가 없다", en: "None" },
    ],
    answer: 1,
    explanation: {
      ko: "50 이 있던 노드는 남아 다음 값을 담는다. 다음 값이 있던 노드의 주소를 들고 있던 곳이 있다면 조심해야 한다.",
      en: "The node that held 50 stays and now holds the next value. Beware if anything kept the address of the other node.",
    },
  },
];
