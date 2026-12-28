// "레드블랙 트리: 색 규칙이 높이를 묶는다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-009)
import type { QuizQuestion } from "@/lib/quiz";

export const RED_BLACK_RULES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "레드블랙 트리에서 있을 수 없는 것은 무엇일까요?",
      en: "Which of these can never be in a red-black tree?",
    },
    choices: [
      { ko: "검정의 자식이 검정", en: "A black child of a black node" },
      { ko: "검정의 자식이 둘 다 빨강", en: "Two red children of a black node" },
      { ko: "빨강의 자식이 빨강", en: "A red child of a red node" },
      { ko: "자식이 없는 빨강", en: "A red node with no child" },
    ],
    answer: 2,
    explanation: {
      ko: "금지된 것은 잇달아 오는 빨강뿐이다. 검정은 잇달아 와도 되지만 길마다 수가 같아야 한다.",
      en: "Only red after red is forbidden. Blacks may follow each other, as long as every way has the same number of them.",
    },
  },
  {
    prompt: {
      ko: "맨 위가 검정이고, 거기서 어느 빈자리로 가든 검정이 셋인 레드블랙 트리가 있습니다. 가장 긴 길에는 노드가 많아야 몇 개일까요?",
      en: "In a red-black tree with a black top, every way from the top to an empty place has three blacks. How many nodes can the longest way have at most?",
    },
    choices: [
      { ko: "6개", en: "6" },
      { ko: "3개", en: "3" },
      { ko: "4개", en: "4" },
      { ko: "9개", en: "9" },
    ],
    answer: 0,
    explanation: {
      ko: "맨 위가 검정이고 빨강은 잇달아 오지 못하니, 검정 하나 뒤에 빨강이 많아야 하나씩 온다. 셋에 셋을 더해 여섯이다.",
      en: "The top is black and reds never follow each other, so each black is followed by at most one red. Three and three make six.",
    },
  },
  {
    prompt: {
      ko: "10, 20, 30 이 한 줄로 늘어진 나무를 규칙에 맞게 칠할 수 없는 까닭은 무엇일까요?",
      en: "Why can a tree with 10, 20 and 30 in one line not be colored by the rules?",
    },
    choices: [
      { ko: "노드가 홀수 개라서", en: "It has an odd number of nodes" },
      {
        ko: "가까운 빈자리와 먼 빈자리까지의 검정 수를 맞출 수 없어서",
        en: "The near and the far empty places cannot get the same number of blacks",
      },
      { ko: "빨강이 하나도 없어야 해서", en: "It must not have any red node" },
      { ko: "값이 정렬되어 있어서", en: "The values are sorted" },
    ],
    answer: 1,
    explanation: {
      ko: "10 의 왼쪽 빈자리까지는 검정이 많아야 하나다. 20 과 30 을 모두 빨강으로 할 수는 없으니 30 아래까지는 적어도 하나가 더 많다.",
      en: "The empty place to the left of 10 has one black at most. 20 and 30 cannot both be red, so the way below 30 has at least one more.",
    },
  },
  {
    prompt: {
      ko: "값 백만 개를 정렬된 차례로 레드블랙 트리에 넣었습니다. 높이는 어떻게 될까요?",
      en: "A million values go into a red-black tree in sorted order. What about the height?",
    },
    choices: [
      { ko: "백만 층이 된다", en: "It becomes a million" },
      { ko: "꼭 20층이 된다", en: "It is exactly 20" },
      { ko: "천 층쯤 된다", en: "It is about a thousand" },
      { ko: "39층을 넘지 않는다", en: "It never exceeds 39" },
    ],
    answer: 3,
    explanation: {
      ko: "어떤 차례로 넣어도 2 log2(n + 1) 을 넘지 못한다. 직접 재니 37층이었다.",
      en: "In any order, it cannot exceed 2 log2(n + 1). When we measured it, there were 37 levels.",
    },
  },
];
