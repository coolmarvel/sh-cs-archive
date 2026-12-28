// "차례로 돌기: 왼쪽, 나, 오른쪽" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-009)
import type { QuizQuestion } from "@/lib/quiz";

export const TREE_IN_ORDER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "맨 위가 8, 그 아래가 3 과 10, 3 아래가 1 과 6 인 나무를 중위 순회하면 어떤 차례로 적힐까요?",
      en: "8 is at the top with 3 and 10 below it, and 1 and 6 are below 3. In what order does in-order traversal write them?",
    },
    choices: [
      { ko: "8 3 1 6 10", en: "8 3 1 6 10" },
      { ko: "1 3 6 8 10", en: "1 3 6 8 10" },
      { ko: "1 6 3 10 8", en: "1 6 3 10 8" },
      { ko: "8 3 10 1 6", en: "8 3 10 1 6" },
    ],
    answer: 1,
    explanation: {
      ko: "왼쪽, 나, 오른쪽 차례로 적으면 이진 탐색 트리에서는 늘 작은 것부터 적힌다.",
      en: "Left, me, right: in a binary search tree this always writes the smallest first.",
    },
  },
  {
    prompt: {
      ko: "오른쪽 자식이 없는 노드의 바로 다음 값은 어디에 있을까요?",
      en: "A node has no right child. Where is the value right after it?",
    },
    choices: [
      { ko: "늘 바로 위의 부모", en: "Its parent, always" },
      { ko: "맨 위의 노드", en: "The node at the top" },
      { ko: "왼쪽 자식", en: "Its left child" },
      {
        ko: "위로 올라가며 처음으로 왼쪽에서 올라온 조상",
        en: "The first ancestor reached from its left on the way up",
      },
    ],
    answer: 3,
    explanation: {
      ko: "오른쪽에서 올라온 조상은 나보다 작다. 왼쪽에서 올라온 첫 조상이 나보다 큰 것 가운데 가장 작다.",
      en: "Ancestors reached from their right are smaller. The first one reached from its left is the smallest of the greater values.",
    },
  },
  {
    prompt: {
      ko: "나무를 모양까지 똑같이 다시 만들려고 합니다. 값을 어떤 차례로 적어 두었다가 넣으면 될까요?",
      en: "You want to rebuild a tree with the very same shape. In which order should its values be written down and inserted?",
    },
    choices: [
      { ko: "부모를 자식보다 먼저 적는 전위 순회", en: "Pre-order, with parents before children" },
      { ko: "작은 것부터 적는 중위 순회", en: "In-order, smallest first" },
      { ko: "자식을 부모보다 먼저 적는 후위 순회", en: "Post-order, with children before parents" },
      { ko: "어떤 차례든 상관없다", en: "Any order will do" },
    ],
    answer: 0,
    explanation: {
      ko: "부모가 먼저 들어가 있어야 자식이 그 아래로 간다. 작은 것부터 넣으면 한 줄로 늘어진다.",
      en: "Children end up below a parent that is already in. Smallest first would give one long line.",
    },
  },
  {
    prompt: {
      ko: "값이 n 개인 나무를 중위 순회하는 데 걸리는 시간은 어떻게 늘까요?",
      en: "How does the time for an in-order traversal grow with the number of values, n?",
    },
    choices: [
      { ko: "n 이 늘어도 그대로다", en: "Not at all" },
      { ko: "n 의 제곱에 비례한다", en: "With the square of n" },
      { ko: "n 에 비례한다", en: "In proportion to n" },
      { ko: "높이에만 달렸다", en: "Only with the height" },
    ],
    answer: 2,
    explanation: {
      ko: "노드마다 하는 일이 정해져 있고, 노드마다 한 번씩 적는다. 높이에 달린 것은 기억해 둘 자리의 수다.",
      en: "Each node is written once, with a fixed amount of work. What depends on the height is how much has to be remembered.",
    },
  },
];
