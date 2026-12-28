// "조인은 짝짓기다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-001)
import type { QuizQuestion } from "@/lib/quiz";

export const JOIN_PAIRS_ROWS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "주문 5건과 손님 4명이 있습니다. 두 표를 쉼표로 늘어놓고 조건을 빠뜨리면 몇 줄이 나올까요?",
      en: "There are 5 orders and 4 customers. If we list the two tables with a comma and forget the condition, how many rows come out?",
    },
    choices: [
      { ko: "4줄", en: "4" },
      { ko: "5줄", en: "5" },
      { ko: "9줄", en: "9" },
      { ko: "20줄", en: "20" },
    ],
    answer: 3,
    explanation: {
      ko: "조건이 없으면 모든 짝이 나온다. 5 x 4 = 20 이다. 오류가 나지 않아 알아채기 어렵다.",
      en: "Without a condition we get every pair: 5 x 4 = 20. Nothing reports an error, so it is easy to miss.",
    },
  },
  {
    prompt: {
      ko: "손님 번호가 1, 1, 1, 2 인 주문 넷을 1번, 2번, 3번 손님과 번호로 조인합니다. 결과는 몇 줄일까요?",
      en: "Four orders carry the customer numbers 1, 1, 1 and 2. We join them by number with customers 1, 2 and 3. How many rows are there?",
    },
    choices: [
      { ko: "3줄", en: "3" },
      { ko: "4줄", en: "4" },
      { ko: "2줄", en: "2" },
      { ko: "12줄", en: "12" },
    ],
    answer: 1,
    explanation: {
      ko: "1번 손님이 세 짝, 2번 손님이 한 짝이다. 3번 손님은 짝이 없어 나오지 않는다. 12는 거르기 전의 짝 수다.",
      en: "Customer 1 is in three pairs and customer 2 in one. Customer 3 has no partner and does not appear. 12 is the number of pairs before filtering.",
    },
  },
  {
    prompt: {
      ko: "음료는 값이 4 이상, 케이크는 6 이상인 주문에 붙습니다. 값이 3, 5, 8 인 주문 셋을 이 조건으로 덤과 조인하면 몇 줄일까요?",
      en: "A drink goes with orders of 4 or more, a cake with 6 or more. We join three orders priced 3, 5 and 8 with the gifts on this condition. How many rows are there?",
    },
    choices: [
      { ko: "3줄", en: "3" },
      { ko: "2줄", en: "2" },
      { ko: "6줄", en: "6" },
      { ko: "1줄", en: "1" },
    ],
    answer: 0,
    explanation: {
      ko: "3은 짝이 없고, 5는 음료 하나, 8은 음료와 케이크 둘과 짝이 된다. 0 + 1 + 2 = 3줄이다.",
      en: "The order of 3 has no partner, 5 pairs with the drink, and 8 with both gifts. 0 + 1 + 2 = 3 rows.",
    },
  },
  {
    prompt: {
      ko: "NATURAL JOIN 을 피하라고 하는 까닭은 무엇일까요?",
      en: "Why are we advised to avoid NATURAL JOIN?",
    },
    choices: [
      { ko: "다른 조인보다 늘 느려서", en: "It is always slower than other joins" },
      {
        ko: "잇는 열이 결과에 두 번 나와서",
        en: "The joined column appears twice in the result",
      },
      {
        ko: "이름이 같은 열이 새로 생기면 조건이 저도 모르게 바뀌어서",
        en: "The condition changes unnoticed when a column with a shared name is added",
      },
      { ko: "빈 값이 있으면 오류가 나서", en: "It fails when a value is missing" },
    ],
    answer: 2,
    explanation: {
      ko: "이름이 같은 열을 모두 견주므로, 상대 표에도 있는 이름의 열이 생기면 조건이 늘어난다. 잇는 열은 결과에 한 번만 나온다.",
      en: "It compares every column with the same name, so adding a column to a table can add to the condition. The joined columns appear only once.",
    },
  },
];
