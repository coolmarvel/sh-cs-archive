// "넣거나 빼거나: 배낭 문제" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-008)
import type { QuizQuestion } from "@/lib/quiz";

export const KNAPSACK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "장면의 표에 1kg 이고 값이 3 인 짐 D 를 한 줄 더합니다. 바로 위 C 줄은 0kg 부터 0, 0, 8, 8, 9, 15, 17 입니다. D 줄의 6kg 칸은 얼마일까요?",
      en: "We add a row for an item D, 1 kg worth 3, to the table in the scene. Row C just above reads 0, 0, 8, 8, 9, 15, 17 from 0 kg on. What goes into row D at 6 kg?",
    },
    choices: [
      { ko: "17", en: "17" },
      { ko: "18", en: "18" },
      { ko: "20", en: "20" },
      { ko: "24", en: "24" },
    ],
    answer: 1,
    explanation: {
      ko: "빼면 17, 넣으면 1kg 을 비운 5kg 칸의 15 에 3 을 더해 18 이다. 큰 쪽을 적는다.",
      en: "Skipping gives 17. Taking D leaves 5 kg, worth 15 above, plus 3: 18. We write the larger one.",
    },
  },
  {
    prompt: {
      ko: "이번 짐을 넣을 때, 같은 줄이 아니라 바로 윗줄의 칸을 보는 까닭은 무엇일까요?",
      en: "When we take an item, why do we look at the row above and not at the same row?",
    },
    choices: [
      {
        ko: "윗줄의 답에는 이번 짐이 들어 있지 않아서",
        en: "The answers in the row above do not contain this item",
      },
      {
        ko: "윗줄의 값이 언제나 더 커서",
        en: "The values in the row above are always larger",
      },
      {
        ko: "윗줄을 보면 셈할 칸이 줄어들어서",
        en: "It leaves fewer cells to work out",
      },
      {
        ko: "윗줄에는 더 무거운 짐이 있어서",
        en: "The row above holds a heavier item",
      },
    ],
    answer: 0,
    explanation: {
      ko: "같은 줄의 답에는 이번 짐이 벌써 들어 있을 수 있다. 거기에 또 더하면 하나뿐인 짐을 두 번 담는다.",
      en: "An answer in the same row may already contain this item. Adding it there would pack the only one twice.",
    },
  },
  {
    prompt: {
      ko: "한도가 10kg 이고 무게를 500g 단위로 잽니다. 0kg 칸도 셀 때 한 줄은 몇 칸일까요?",
      en: "The limit is 10 kg, and we weigh in steps of 500 g. How many cells does a row have, counting the one for 0 kg?",
    },
    choices: [
      { ko: "10칸", en: "10" },
      { ko: "11칸", en: "11" },
      { ko: "20칸", en: "20" },
      { ko: "21칸", en: "21" },
    ],
    answer: 3,
    explanation: {
      ko: "0, 0.5, 1 처럼 0.5kg 씩 10kg 까지 가면 20번 커지고, 0kg 을 더해 21칸이다.",
      en: "Going from 0 to 10 kg in steps of 0.5 kg takes 20 steps. With the cell for 0 kg, that is 21.",
    },
  },
  {
    prompt: {
      ko: "한도는 그대로 두고 짐을 30개에서 31개로 늘렸습니다. 무엇이 어떻게 달라질까요?",
      en: "We go from 30 items to 31 and keep the limit. What changes, and by how much?",
    },
    choices: [
      {
        ko: "고르는 방법도 표의 칸도 두 배가 된다",
        en: "Both the ways to pack and the cells double",
      },
      {
        ko: "고르는 방법은 하나 늘고, 표의 칸은 두 배가 된다",
        en: "There is one more way to pack, and twice as many cells",
      },
      {
        ko: "고르는 방법은 두 배가 되고, 표는 한 줄 늘어난다",
        en: "The ways to pack double, and the table gets one more row",
      },
      {
        ko: "고르는 방법은 두 배가 되고, 표는 그대로다",
        en: "The ways to pack double, and the table stays the same",
      },
    ],
    answer: 2,
    explanation: {
      ko: "앞의 방법마다 새 짐을 빼는 것과 넣는 것이 있어 두 배가 된다. 표에는 새 짐의 줄 하나만 더 채운다.",
      en: "Each way so far can skip the new item or take it, so they double. In the table, we only fill one more row for it.",
    },
  },
];
