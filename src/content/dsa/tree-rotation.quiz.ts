// "회전: 차례를 지키며 모양만 바꾼다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-009)
import type { QuizQuestion } from "@/lib/quiz";

export const TREE_ROTATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "맨 위가 10, 그 아래가 5 와 20, 20 아래가 15 와 25 입니다. 20 을 10 위로 올리면 15 는 어디로 갈까요?",
      en: "10 is at the top with 5 and 20 below it, and 15 and 25 are below 20. If 20 is raised above 10, where does 15 go?",
    },
    choices: [
      { ko: "그대로 20 의 왼쪽 자식이다", en: "It stays the left child of 20" },
      { ko: "10 의 오른쪽 자식이 된다", en: "It becomes the right child of 10" },
      { ko: "5 의 오른쪽 자식이 된다", en: "It becomes the right child of 5" },
      { ko: "25 의 왼쪽 자식이 된다", en: "It becomes the left child of 25" },
    ],
    answer: 1,
    explanation: {
      ko: "15 는 10 보다 크고 20 보다 작다. 20 의 왼쪽에는 10 이 오고, 10 의 오른쪽이 비어 있으니 거기로 간다.",
      en: "15 is greater than 10 and less than 20. The left of 20 now holds 10, and the right of 10 has become free.",
    },
  },
  {
    prompt: {
      ko: "회전을 해도 늘 그대로인 것은 무엇일까요?",
      en: "What always stays the same in a rotation?",
    },
    choices: [
      { ko: "나무의 높이", en: "The height of the tree" },
      { ko: "맨 위의 노드", en: "The node at the top" },
      { ko: "노드마다의 층", en: "The level of each node" },
      { ko: "작은 것부터 읽은 차례", en: "The order when read smallest first" },
    ],
    answer: 3,
    explanation: {
      ko: "왼쪽 아래는 작고 오른쪽 아래는 크다는 규칙이 지켜진다. 높이는 줄 수도, 늘 수도, 그대로일 수도 있다.",
      en: "Less stays on the left and greater on the right. The height may go down, go up, or stay as it was.",
    },
  },
  {
    prompt: {
      ko: "값이 백만 개 든 나무에서 회전을 한 번 하려면 얼마나 일해야 할까요?",
      en: "How much work is a single rotation in a tree with a million values?",
    },
    choices: [
      { ko: "주소 몇 개만 고친다", en: "A few addresses are changed" },
      { ko: "아래에 달린 노드를 모두 옮긴다", en: "All nodes below are moved" },
      { ko: "값을 다시 정렬한다", en: "The values are sorted again" },
      { ko: "높이만큼 노드를 고친다", en: "As many nodes are changed as the tree is high" },
    ],
    answer: 0,
    explanation: {
      ko: "가지는 통째로 매달린 채 따라온다. 고치는 것은 매단 자리의 주소뿐이라 나무의 크기와 상관없다.",
      en: "Branches come along as they are. Only the addresses they hang from change, so the size of the tree does not matter.",
    },
  },
  {
    prompt: {
      ko: "30 의 왼쪽에 10, 10 의 오른쪽에 20 이 달려 꺾였습니다. 높이를 2 로 줄이려면?",
      en: "10 hangs to the left of 30, and 20 to the right of 10, so the line is bent. How do you get the height down to 2?",
    },
    choices: [
      { ko: "10 을 30 위로 한 번 올린다", en: "Raise 10 above 30, once" },
      { ko: "30 을 20 위로 올린다", en: "Raise 30 above 20" },
      {
        ko: "20 을 10 위로, 이어서 30 위로 올린다",
        en: "Raise 20 above 10, then above 30",
      },
      { ko: "회전으로는 줄일 수 없다", en: "Rotations cannot do it" },
    ],
    answer: 2,
    explanation: {
      ko: "먼저 20 을 10 위로 올려 줄을 펴고, 다시 30 위로 올리면 20 이 맨 위에 온다. 10 을 바로 올리면 반대로 꺾일 뿐이다.",
      en: "Raising 20 above 10 straightens the line, and raising it again puts it on top. Raising 10 right away only flips the bend.",
    },
  },
];
