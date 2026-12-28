// "짝이 없는 줄도 남기기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-001)
import type { QuizQuestion } from "@/lib/quiz";

export const OUTER_JOIN_KEEPS_ROWS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "왼쪽 표는 5줄, 오른쪽 표는 8줄인데 짝이 하나도 없습니다. LEFT JOIN 의 결과는 몇 줄일까요?",
      en: "The left table has 5 rows and the right one 8, but no two rows match. How many rows does a LEFT JOIN give?",
    },
    choices: [
      { ko: "0줄", en: "0" },
      { ko: "5줄", en: "5" },
      { ko: "8줄", en: "8" },
      { ko: "13줄", en: "13" },
    ],
    answer: 1,
    explanation: {
      ko: "왼쪽의 다섯 줄이 모두 NULL 을 달고 남는다. 13줄은 양쪽을 다 남기는 FULL JOIN 이다.",
      en: "All five rows on the left stay, with NULLs beside them. 13 is what a FULL JOIN would give, keeping both sides.",
    },
  },
  {
    prompt: {
      ko: "JOIN 의 결과가 6줄입니다. 짝이 없던 줄은 왼쪽에 2줄, 오른쪽에 3줄입니다. FULL JOIN 은 몇 줄일까요?",
      en: "A JOIN gives 6 rows. Two rows on the left and three on the right had no partner. How many rows does a FULL JOIN give?",
    },
    choices: [
      { ko: "6줄", en: "6" },
      { ko: "8줄", en: "8" },
      { ko: "9줄", en: "9" },
      { ko: "11줄", en: "11" },
    ],
    answer: 3,
    explanation: {
      ko: "짝이 된 6줄에 짝이 없던 2줄과 3줄을 더한다. 8줄은 LEFT JOIN, 9줄은 RIGHT JOIN 이다.",
      en: "To the 6 rows with a partner we add 2 and 3 without one. 8 is the LEFT JOIN, and 9 the RIGHT JOIN.",
    },
  },
  {
    prompt: {
      ko: "손님 c 에 주문 o 를 LEFT JOIN 해 손님마다 주문 수를 셉니다. 주문이 없는 손님이 0 으로 나오는 것은 어느 것일까요?",
      en: "We LEFT JOIN orders o to customers c and count the orders of each customer. Which one gives 0 for a customer without orders?",
    },
    choices: [
      { ko: "count(o.id)", en: "count(o.id)" },
      { ko: "count(*)", en: "count(*)" },
      { ko: "count(c.id)", en: "count(c.id)" },
      { ko: "count(1)", en: "count(1)" },
    ],
    answer: 0,
    explanation: {
      ko: "남겨진 줄에서 NULL 인 것은 주문 쪽의 열이다. 나머지 셋은 그 줄에서도 NULL 이 아니어서 1 이 된다.",
      en: "In the row that was kept, the NULLs are in the columns of the orders. The other three are not NULL in that row, so they give 1.",
    },
  },
  {
    prompt: {
      ko: "주문의 메모 열은 비워 둘 수 있습니다. 손님에 주문을 LEFT JOIN 하고 WHERE o.memo IS NULL 로 거르면 누가 나올까요?",
      en: "The note column of an order may be left blank. We LEFT JOIN orders to customers and filter with WHERE o.note IS NULL. Who comes out?",
    },
    choices: [
      { ko: "주문이 없는 손님만", en: "Only customers without orders" },
      { ko: "메모가 빈 주문이 있는 손님만", en: "Only customers with an order without a note" },
      {
        ko: "주문이 없는 손님과, 메모가 빈 주문이 있는 손님",
        en: "Customers without orders, and customers with an order without a note",
      },
      { ko: "아무도 나오지 않는다", en: "Nobody" },
    ],
    answer: 2,
    explanation: {
      ko: "짝이 없어 채운 NULL 과 처음부터 비어 있던 NULL 을 가릴 수 없다. 비어 있을 수 없는 열로 물어야 한다.",
      en: "A NULL filled in for want of a partner looks the same as one that was there from the start. Check a column that can never be empty.",
    },
  },
];
