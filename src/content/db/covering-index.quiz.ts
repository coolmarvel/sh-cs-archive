// "덮는 색인: 표에 가지 않고 답하기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-003)
import type { QuizQuestion } from "@/lib/quiz";

export const COVERING_INDEX_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "주문 표에 (손님 번호) INCLUDE (금액) 색인만 있습니다. 표에 가지 않고 답할 수 있는 질의는 어느 것일까요?",
      en: "The orders table has only an index on (customer number) INCLUDE (amount). Which query can be answered without visiting the table?",
    },
    choices: [
      { ko: "25번 손님의 주문 날짜", en: "The order dates of customer 25" },
      { ko: "25번 손님 주문의 모든 열", en: "Every column of customer 25's orders" },
      { ko: "25번 손님이 쓴 금액의 합", en: "The total amount customer 25 spent" },
      {
        ko: "25번 손님이 5월에 쓴 금액의 합",
        en: "The total amount customer 25 spent in May",
      },
    ],
    answer: 2,
    explanation: {
      ko: "손님 번호와 금액은 모두 색인에 있다. 날짜는 없으니, 날짜를 달라고 하거나 조건에 쓰면 표에 가야 한다.",
      en: "The customer number and the amount are both in the index. The date is not, so asking for it, or using it in a condition, means going to the table.",
    },
  },
  {
    prompt: {
      ko: "손님 번호의 색인에 열을 하나 더 담아 덮는 색인으로 만들려 합니다. 어떤 질의일 때 아끼는 페이지가 가장 많을까요?",
      en: "You want to add one column to the index on the customer number and make it a covering index. For which query would this save the most pages?",
    },
    choices: [
      {
        ko: "표 곳곳에 흩어진 1,000줄의 금액을 더하는 질의",
        en: "Adding up the amounts of 1,000 rows scattered over the table",
      },
      {
        ko: "주문이 한 건뿐인 손님의 금액을 찾는 질의",
        en: "Finding the amount for a customer with a single order",
      },
      {
        ko: "한 페이지에 모여 있는 50줄의 금액을 더하는 질의",
        en: "Adding up the amounts of 50 rows that share one page",
      },
      { ko: "손님의 주문이 몇 건인지 세는 질의", en: "Counting the orders of a customer" },
    ],
    answer: 0,
    explanation: {
      ko: "흩어진 1,000줄은 표에서 거의 1,000페이지를 읽게 한다. 한 줄이나 한 페이지에 모인 줄은 한 페이지만 아끼고, 세기만 하는 질의는 이미 덮여 있다.",
      en: "A thousand scattered rows cost almost a thousand pages of the table. A single row, or rows on one page, would save only one page, and a query that only counts is covered already.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 필요한 열이 모두 색인에 있는데도 표를 수백 페이지 읽었습니다. 가장 그럴듯한 까닭은 무엇일까요?",
      en: "In PostgreSQL, every column we need is in the index, and yet hundreds of table pages were read. What is the most likely reason?",
    },
    choices: [
      {
        ko: "INCLUDE 에 적은 열은 늘 표에서 읽는다",
        en: "Columns in INCLUDE are always read from the table",
      },
      { ko: "색인이 표보다 작다", en: "The index is smaller than the table" },
      { ko: "합을 구하려면 표가 있어야 한다", en: "A total can only be computed from the table" },
      {
        ko: "많은 줄을 고친 뒤 아직 VACUUM 이 돌지 않았다",
        en: "Many rows were changed, and VACUUM has not run since",
      },
    ],
    answer: 3,
    explanation: {
      ko: "줄을 고치면 그 페이지의 '모두에게 보임' 표시가 사라진다. 표시가 없는 페이지의 줄은 표에 가서 확인해야 하고, VACUUM 이 표시를 다시 붙인다.",
      en: "Changing a row removes the visible-to-all mark of its page. Rows on pages without the mark have to be checked in the table, until VACUUM puts the marks back.",
    },
  },
  {
    prompt: {
      ko: "(손님 번호) INCLUDE (금액) 색인에서 항목의 차례는 어떻게 정해질까요?",
      en: "What decides the order of the entries in an index on (customer number) INCLUDE (amount)?",
    },
    choices: [
      { ko: "금액으로 먼저, 같으면 손님 번호로", en: "First the amount, then the customer number" },
      {
        ko: "손님 번호로 정하고, 금액은 차례에 쓰이지 않는다",
        en: "The customer number, and the amount plays no part in it",
      },
      { ko: "손님 번호와 금액을 더한 값으로", en: "The customer number plus the amount" },
      { ko: "줄이 들어온 차례로", en: "The order in which the rows arrived" },
    ],
    answer: 1,
    explanation: {
      ko: "INCLUDE 의 열은 잎에 담겨 있기만 하다. 그래서 답을 꺼내는 데는 쓰지만, 금액으로 찾거나 금액의 차례로 읽는 데는 도움이 되지 않는다.",
      en: "A column in INCLUDE is only carried along in the leaves. It is there to answer the query, but it does not help to search by amount or to read in order of the amount.",
    },
  },
];
