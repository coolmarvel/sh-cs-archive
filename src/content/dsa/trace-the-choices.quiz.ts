// "표에서 고른 것 되짚기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-008)
import type { QuizQuestion } from "@/lib/quiz";

export const TRACE_THE_CHOICES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "배낭의 표에 1kg 이고 값이 3 인 짐 D 의 줄을 더했습니다. D 줄의 6kg 칸은 18, 바로 위 C 줄의 6kg 칸은 17 입니다. 다음에 볼 칸은 어디일까요?",
      en: "We added a row for an item D, 1 kg worth 3, to the knapsack table. Row D says 18 at 6 kg, and row C just above says 17. Which cell comes next?",
    },
    choices: [
      { ko: "C 줄의 6kg 칸", en: "Row C at 6 kg" },
      { ko: "C 줄의 5kg 칸", en: "Row C at 5 kg" },
      { ko: "D 줄의 5kg 칸", en: "Row D at 5 kg" },
      { ko: "B 줄의 5kg 칸", en: "Row B at 5 kg" },
    ],
    answer: 1,
    explanation: {
      ko: "값이 다르니 D 를 담았다. D 의 1kg 을 빼고 윗줄로 간다. 그 칸의 15 에 3 을 더해 18 이 됐다.",
      en: "The values differ, so D is in the bag. We take off its 1 kg and go to the row above. The 15 there plus 3 made 18.",
    },
  },
  {
    prompt: {
      ko: "1원, 4원, 5원짜리로 8원까지 표를 채우고, 칸마다 마지막 동전도 적었습니다. 이 표만 보고 알 수 없는 것은 어느 것일까요?",
      en: "With coins of 1, 4 and 5, we filled the table up to 8 and noted the last coin in every cell. What can this table not tell us?",
    },
    choices: [
      { ko: "5원을 내는 가장 적은 동전 수", en: "The fewest coins that pay 5" },
      { ko: "7원을 가장 적게 낼 때 쓴 동전", en: "Which coins pay 7 with the fewest" },
      { ko: "9원을 가장 적게 낼 때 쓴 동전", en: "Which coins pay 9 with the fewest" },
      { ko: "8원에서 마지막에 놓은 동전", en: "Which coin was placed last for 8" },
    ],
    answer: 2,
    explanation: {
      ko: "작은 금액의 답은 표에 모두 들어 있다. 9원은 채운 적이 없으니, 한 칸을 더 채워야 한다.",
      en: "The answers for smaller amounts are all in the table. 9 was never filled in, so it takes one more cell.",
    },
  },
  {
    prompt: {
      ko: "거꾸로 읽다가 지금 칸과 바로 위 칸의 값이 같았습니다. 이것은 무엇을 뜻할까요?",
      en: "While reading back, the current cell and the one just above hold the same value. What does that mean?",
    },
    choices: [
      { ko: "이 짐을 꼭 담아야 한다", en: "This item has to be in the bag" },
      { ko: "이 짐을 두 번 담았다", en: "This item was packed twice" },
      { ko: "표를 잘못 채웠다", en: "The table was filled in wrongly" },
      {
        ko: "이 짐을 담지 않아도 같은 값이 된다",
        en: "We can have the same value without this item",
      },
    ],
    answer: 3,
    explanation: {
      ko: "위 칸은 이 짐 없이 낼 수 있는 가장 큰 값이다. 그것과 같으니 빼도 된다. 담아도 똑같이 좋은 때가 있을 뿐이다.",
      en: "The cell above is the best value without this item. It is the same, so the item can stay out. At most, taking it is just as good.",
    },
  },
  {
    prompt: {
      ko: "고른 것을 따로 적지 않았습니다. 다시 견주는 방법으로 담은 짐을 모두 찾으려면 무엇이 남아 있어야 할까요?",
      en: "We did not note any choices. To find every item in the bag by comparing again, what do we need to have kept?",
    },
    choices: [
      { ko: "모든 줄", en: "Every row" },
      { ko: "마지막 칸", en: "The last cell" },
      { ko: "마지막 줄", en: "The last row" },
      { ko: "마지막 두 줄", en: "The last two rows" },
    ],
    answer: 0,
    explanation: {
      ko: "짐마다 그 줄과 바로 윗줄을 견주니 줄이 모두 있어야 한다. 마지막 두 줄로는 맨 끝의 짐 하나만 알 수 있다.",
      en: "For every item we compare its row with the one above, so we need them all. The last two rows only tell us about the last item.",
    },
  },
];
