// "집계 함수" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-002)
import type { QuizQuestion } from "@/lib/quiz";

export const AGGREGATE_FUNCTIONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "주문 넷의 별점이 5, NULL, 3, 4 입니다. avg(rating) 은 얼마일까요?",
      en: "Four orders have the ratings 5, NULL, 3 and 4. What is avg(rating)?",
    },
    choices: [
      { ko: "3", en: "3" },
      { ko: "5", en: "5" },
      { ko: "4", en: "4" },
      { ko: "NULL", en: "NULL" },
    ],
    answer: 2,
    explanation: {
      ko: "NULL 은 건너뛰니 12 를 셋으로 나눈다. 3 은 줄 수인 넷으로 나눈 값이다.",
      en: "NULL is skipped, so 12 is divided by three. Dividing by all four rows would give 3.",
    },
  },
  {
    prompt: {
      ko: "조건에 맞는 주문이 하나도 없습니다. 묶지 않고 count(*) 와 sum(price) 를 함께 물으면 무엇이 나올까요?",
      en: "No order matches the condition. Without any grouping, what do count(*) and sum(price) give together?",
    },
    choices: [
      { ko: "한 줄이 나오고, 0 과 NULL 이다", en: "One row, with 0 and NULL" },
      { ko: "한 줄이 나오고, 둘 다 0 이다", en: "One row, with 0 twice" },
      { ko: "한 줄도 나오지 않는다", en: "No row at all" },
      { ko: "오류가 난다", en: "An error" },
    ],
    answer: 0,
    explanation: {
      ko: "묶지 않은 집계는 늘 한 줄을 낸다. 센 것은 0 이고, 더한 것이 없는 합계는 NULL 이다.",
      en: "Without grouping there is always one row. The count is 0, and a sum with nothing to add is NULL.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 price 는 integer 열이고, 네 줄의 합계가 22 입니다. sum(price) / count(*) 는 얼마일까요?",
      en: "In PostgreSQL, price is a column of type integer, and it adds up to 22 over four rows. What is sum(price) / count(*)?",
    },
    choices: [
      { ko: "5.5", en: "5.5" },
      { ko: "6", en: "6" },
      { ko: "오류", en: "an error" },
      { ko: "5", en: "5" },
    ],
    answer: 3,
    explanation: {
      ko: "정수끼리 나누면 소수점 아래를 버린다. 5.5 를 얻으려면 avg(price) 를 쓴다.",
      en: "Dividing integers drops the fraction. To get 5.5, use avg(price).",
    },
  },
  {
    prompt: {
      ko: "한 가게는 주문 10건의 평균이 3, 다른 가게는 30건의 평균이 5 입니다. 두 가게를 합친 40건의 평균은 얼마일까요?",
      en: "One shop has 10 orders averaging 3, another has 30 orders averaging 5. What is the average of all 40 orders?",
    },
    choices: [
      { ko: "4", en: "4" },
      { ko: "4.5", en: "4.5" },
      { ko: "8", en: "8" },
      { ko: "이것만으로는 알 수 없다", en: "This is not enough to tell" },
    ],
    answer: 1,
    explanation: {
      ko: "합계는 30 + 150 = 180 이고, 40으로 나누면 4.5 다. 4 는 두 평균을 똑같은 몫으로 친 값이다.",
      en: "The sum is 30 + 150 = 180, and divided by 40 that is 4.5. The answer 4 gives both averages the same weight.",
    },
  },
];
