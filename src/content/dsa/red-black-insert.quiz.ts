// "레드블랙 트리에 넣기: 빨강으로 넣고 삼촌을 본다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-009)
import type { QuizQuestion } from "@/lib/quiz";

export const RED_BLACK_INSERT_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "레드블랙 트리에 새 노드를 빨강으로 넣는 까닭은 무엇일까요?",
      en: "Why does a new node go into a red-black tree as a red one?",
    },
    choices: [
      { ko: "빨강이 견주기에 더 빨라서", en: "Red nodes are faster to compare" },
      { ko: "맨 위가 늘 빨강이라서", en: "The top is always red" },
      { ko: "빨강이면 부모를 볼 필요가 없어서", en: "The parent need not be looked at" },
      {
        ko: "빈자리까지의 검정 수가 달라지지 않아서",
        en: "The number of blacks on each way stays the same",
      },
    ],
    answer: 3,
    explanation: {
      ko: "검정으로 넣으면 그 길만 하나 늘어 나무 전체와 어긋난다. 빨강이면 부모도 빨강일 때만 고치면 된다.",
      en: "A black one would add to just that way and upset the whole tree. A red one needs repair only if its parent is red too.",
    },
  },
  {
    prompt: {
      ko: "새 노드의 부모와 삼촌이 모두 빨강입니다. 무엇을 할까요?",
      en: "The parent and the uncle of a new node are both red. What do you do?",
    },
    choices: [
      { ko: "부모를 할아버지 위로 올린다", en: "Raise the parent above the grandparent" },
      {
        ko: "부모와 삼촌은 검정, 할아버지는 빨강으로 칠한다",
        en: "Paint parent and uncle black, the grandparent red",
      },
      { ko: "새 노드를 검정으로 바꾼다", en: "Turn the new node black" },
      { ko: "삼촌을 뺐다가 다시 넣는다", en: "Take the uncle out and put it back in" },
    ],
    answer: 1,
    explanation: {
      ko: "할아버지의 검정을 둘에게 내려 주면 어느 길에서나 검정의 수가 그대로다. 돌리지 않는다.",
      en: "Handing the grandparent's black down to both keeps the count the same on every way. Nothing is rotated.",
    },
  },
  {
    prompt: {
      ko: "앞의 문제처럼 색을 바꾸었습니다. 더 살펴볼 것은 무엇일까요?",
      en: "The colors have been changed as in the question before. What is left to check?",
    },
    choices: [
      { ko: "할아버지의 부모가 빨강인지", en: "Whether the parent of the grandparent is red" },
      { ko: "새 노드의 자식이 검정인지", en: "Whether the children of the new node are black" },
      { ko: "삼촌의 자식이 둘인지", en: "Whether the uncle has two children" },
      { ko: "아무것도 없다. 늘 끝이다", en: "Nothing. It is always done" },
    ],
    answer: 0,
    explanation: {
      ko: "할아버지가 빨강이 되었으니 그 위와 겹칠 수 있다. 할아버지를 새 노드로 보고 두 층 위에서 다시 살핀다.",
      en: "The grandparent is red now and may clash with the node above it. Treat it as the new node and look again two levels up.",
    },
  },
  {
    prompt: {
      ko: "할아버지 30 의 오른쪽이 빨강 40, 40 의 왼쪽이 새 노드 35 이고 삼촌 자리는 비었습니다. 몇 번 돌려야 할까요?",
      en: "Red 40 is to the right of the grandparent 30, the new node 35 is to the left of 40, and the uncle's place is empty. How many rotations does it take?",
    },
    choices: [
      { ko: "돌리지 않는다", en: "None" },
      { ko: "한 번", en: "One" },
      { ko: "두 번", en: "Two" },
      { ko: "맨 위에 닿을 때까지", en: "As many as it takes to reach the top" },
    ],
    answer: 2,
    explanation: {
      ko: "빈자리는 검정이니 돌리는 경우다. 줄이 꺾였으므로 35 를 40 위로 올려 펴고, 다시 30 위로 올린다.",
      en: "An empty place is black, so this is a case for rotating. The line is bent: raise 35 above 40 first, and then above 30.",
    },
  },
];
