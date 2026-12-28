// "한 줄로 줄이기: 거꾸로 훑는 까닭" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DSA-008)
import type { QuizQuestion } from "@/lib/quiz";

export const ONE_ROW_TABLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "0 으로 채운 한 줄(0kg 부터 6kg)에, 하나뿐인 3kg 짜리 짐(값 5)을 앞에서부터 고쳐 넣었습니다. 6kg 칸에는 무엇이 적힐까요?",
      en: "A single row, 0 to 6 kg, is all zeros. We put in an item of 3 kg worth 5, starting from the front. What ends up at 6 kg?",
    },
    choices: [
      { ko: "0", en: "0" },
      { ko: "5", en: "5" },
      { ko: "10", en: "10" },
      { ko: "15", en: "15" },
    ],
    answer: 2,
    explanation: {
      ko: "3kg 칸이 먼저 5 가 되고, 6kg 칸이 그 새 값을 읽어 5 를 또 더한다. 짐이 하나뿐이니 맞는 답은 5 다.",
      en: "The 3 kg cell becomes 5 first. Then 6 kg reads that new value and adds 5 again. With only one item, the right answer is 5.",
    },
  },
  {
    prompt: {
      ko: "뒤에서부터 고치면 왼쪽에서 읽는 칸이 늘 옛 값입니다. 왜 그럴까요?",
      en: "When we start from the back, the cell we read on the left always has its old value. Why?",
    },
    choices: [
      {
        ko: "왼쪽 칸은 지금 칸보다 나중에 고치니까",
        en: "Cells on the left are changed later than this one",
      },
      {
        ko: "왼쪽 칸은 늘 값이 더 작으니까",
        en: "Cells on the left always hold smaller values",
      },
      {
        ko: "왼쪽 칸에는 어떤 짐도 들어가지 않으니까",
        en: "No item ever fits into the cells on the left",
      },
      {
        ko: "왼쪽 칸은 고친 다음 되돌려 놓으니까",
        en: "Cells on the left are changed and then put back",
      },
    ],
    answer: 0,
    explanation: {
      ko: "무거운 칸부터 가벼운 칸으로 간다. 지금 칸보다 가벼운 칸은 아직 차례가 오지 않았다.",
      en: "We go from the heavy cells to the light ones. The turn of any lighter cell has not come yet.",
    },
  },
  {
    prompt: {
      ko: "배낭을 한 줄로 끝까지 풀었습니다. 남은 줄만 보고 알 수 있는 것은 어느 것일까요?",
      en: "We solved a knapsack with a single row. What can we still tell from that row alone?",
    },
    choices: [
      { ko: "어떤 짐을 담았는지", en: "Which items are in the bag" },
      {
        ko: "한도가 1kg 작았다면 가장 큰 값이 얼마인지",
        en: "The best value if the limit were 1 kg lower",
      },
      {
        ko: "마지막 짐이 없었다면 가장 큰 값이 얼마인지",
        en: "The best value if the last item were gone",
      },
      {
        ko: "가장 좋게 담는 방법이 몇 가지인지",
        en: "How many equally good ways to pack there are",
      },
    ],
    answer: 1,
    explanation: {
      ko: "한 줄에는 한도까지의 무게마다 가장 큰 값이 들어 있다. 마지막 칸의 바로 왼쪽을 보면 된다. 나머지는 덮어썼거나 적은 적이 없다.",
      en: "The row holds the best value for every weight up to the limit. Just look at the cell to the left of the last one. The rest was overwritten or never noted.",
    },
  },
  {
    prompt: {
      ko: "1원, 4원, 5원짜리를 얼마든지 쓸 수 있습니다. 동전을 한 종류씩 더해 가며 한 줄을 고친다면 어느 쪽부터 고쳐야 할까요?",
      en: "There is no end of coins of 1, 4 and 5. If we update a single row, adding one kind of coin at a time, which end do we start from?",
    },
    choices: [
      {
        ko: "큰 금액부터. 같은 동전을 또 쓰면 안 되니까",
        en: "The largest amount, so that no coin is used twice",
      },
      {
        ko: "큰 금액부터. 옛 값만 읽어야 하니까",
        en: "The largest amount, so that we only read old values",
      },
      {
        ko: "어느 쪽이든 같다. 동전이 넉넉하니까",
        en: "Either end, since there are plenty of coins",
      },
      {
        ko: "작은 금액부터. 같은 동전을 또 쓸 수 있어야 하니까",
        en: "The smallest amount, so that a coin can be used again",
      },
    ],
    answer: 3,
    explanation: {
      ko: "작은 금액부터 고치면 이번 동전을 이미 쓴 새 값을 읽어 하나를 더 놓을 수 있다. 큰 금액부터 고치면 종류마다 하나까지만 쓰게 된다.",
      en: "From the smallest amount, we read new values that already use this coin, and can place one more. From the largest, each kind would be used at most once.",
    },
  },
];
