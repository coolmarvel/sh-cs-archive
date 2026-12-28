// "윈도 함수" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-002)
import type { QuizQuestion } from "@/lib/quiz";

export const WINDOW_FUNCTIONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "손님 3명이 한 주문이 모두 10건입니다. SELECT id, sum(price) OVER (PARTITION BY customer_id) FROM orders 는 몇 줄을 낼까요?",
      en: "3 customers placed 10 orders in all. How many rows does SELECT id, sum(price) OVER (PARTITION BY customer_id) FROM orders give?",
    },
    choices: [
      { ko: "1줄", en: "1" },
      { ko: "3줄", en: "3" },
      { ko: "10줄", en: "10" },
      { ko: "30줄", en: "30" },
    ],
    answer: 2,
    explanation: {
      ko: "윈도 함수는 줄을 줄이지 않는다. 줄마다 그 손님의 합계가 붙는다. 3줄은 GROUP BY 의 답이다.",
      en: "A window function does not reduce the rows. Each row gets its customer's total. Three rows is what GROUP BY would give.",
    },
  },
  {
    prompt: {
      ko: "날짜가 서로 다른 세 줄의 값이 날짜 차례로 3, 2, 5 입니다. sum(값) OVER (ORDER BY 날짜) 는 둘째 줄에서 얼마일까요?",
      en: "Three rows have different dates, and in date order their values are 3, 2, 5. What is sum(value) OVER (ORDER BY date) in the second row?",
    },
    choices: [
      { ko: "5", en: "5" },
      { ko: "2", en: "2" },
      { ko: "10", en: "10" },
      { ko: "7", en: "7" },
    ],
    answer: 0,
    explanation: {
      ko: "처음부터 지금 줄까지 더하니 3 + 2 = 5 다. 10 은 마지막 줄의 값이다.",
      en: "It adds from the start up to the current row: 3 + 2 = 5. The 10 appears in the last row.",
    },
  },
  {
    prompt: {
      ko: "WHERE row_number() OVER (ORDER BY price DESC) = 1 이라고 적으면 왜 오류가 날까요?",
      en: "Why is WHERE row_number() OVER (ORDER BY price DESC) = 1 an error?",
    },
    choices: [
      {
        ko: "row_number 에는 PARTITION BY 가 꼭 있어야 해서",
        en: "row_number needs a PARTITION BY",
      },
      { ko: "번호가 1 인 줄이 여럿일 수 있어서", en: "Several rows could have the number 1" },
      { ko: "WHERE 에는 함수를 적을 수 없어서", en: "WHERE cannot contain functions" },
      {
        ko: "윈도 함수는 WHERE 로 거른 다음에 셈해서, 그때는 번호가 없어서",
        en: "Window functions are worked out after WHERE has filtered, so there is no number yet",
      },
    ],
    answer: 3,
    explanation: {
      ko: "번호는 SELECT 때 생긴다. 번호를 매기는 질의를 FROM 안에 넣고 바깥에서 거른다.",
      en: "The number is made during SELECT. Put the query that numbers the rows inside FROM, and filter outside it.",
    },
  },
  {
    prompt: {
      ko: "손님마다 가장 비싼 주문을 고르는데, 값이 같아 1등이 둘이면 둘 다 보고 싶습니다. 안쪽 질의에서 무엇으로 번호를 매기고 1 을 고를까요?",
      en: "We pick each customer's priciest order, and if two orders tie for first we want both. What should number the rows in the inner query before we keep the 1s?",
    },
    choices: [
      { ko: "row_number()", en: "row_number()" },
      { ko: "rank()", en: "rank()" },
      { ko: "count(*)", en: "count(*)" },
      { ko: "sum(price)", en: "sum(price)" },
    ],
    answer: 1,
    explanation: {
      ko: "rank 는 값이 같으면 같은 등수를 주어 둘 다 1 이다. row_number 는 하나에만 1 을 준다.",
      en: "rank gives tied values the same place, so both are 1. row_number gives the 1 to only one of them.",
    },
  },
];
