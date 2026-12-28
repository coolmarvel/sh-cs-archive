// "count 셋의 차이" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-002)
import type { QuizQuestion } from "@/lib/quiz";

export const COUNT_STAR_OR_COLUMN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "주문 네 건의 별점이 5, NULL, 3, 3 입니다. count(*), count(별점), count(DISTINCT 별점) 은 차례로 얼마일까요?",
      en: "Four orders have the ratings 5, NULL, 3 and 3. What do count(*), count(rating) and count(DISTINCT rating) give, in that order?",
    },
    choices: [
      { ko: "4, 4, 3", en: "4, 4, 3" },
      { ko: "3, 3, 2", en: "3, 3, 2" },
      { ko: "4, 3, 3", en: "4, 3, 3" },
      { ko: "4, 3, 2", en: "4, 3, 2" },
    ],
    answer: 3,
    explanation: {
      ko: "줄은 넷, 빈칸이 아닌 값은 셋, 서로 다른 값은 5 와 3 둘이다. DISTINCT 도 NULL 은 세지 않는다.",
      en: "There are four rows, three values that are not blank, and two different values, 5 and 3. DISTINCT does not count NULL either.",
    },
  },
  {
    prompt: {
      ko: "배달이 2건, 포장이 3건인 표에서 count(CASE WHEN 배달 THEN 1 ELSE 0 END) 는 얼마일까요?",
      en: "A table has 2 deliveries and 3 pickups. What does count(CASE WHEN delivery THEN 1 ELSE 0 END) give?",
    },
    choices: [
      { ko: "2", en: "2" },
      { ko: "5", en: "5" },
      { ko: "3", en: "3" },
      { ko: "0", en: "0" },
    ],
    answer: 1,
    explanation: {
      ko: "0 도 빈칸이 아니라 값이라 다섯 줄을 모두 센다. ELSE 를 빼거나 count 대신 sum 을 쓰면 2 다.",
      en: "A 0 is a value, not a blank, so all five rows are counted. Drop the ELSE, or use sum instead of count, to get 2.",
    },
  },
  {
    prompt: {
      ko: "손님 표에 주문 표를 LEFT JOIN 하고 손님별로 묶었습니다. 주문이 없는 손님이 0건으로 나오게 하려면 무엇을 적을까요?",
      en: "We LEFT JOIN the orders to the customers and group by customer. What do we write so that a customer without orders shows 0?",
    },
    choices: [
      { ko: "count(주문 표의 기본 키)", en: "count(primary key of the order table)" },
      { ko: "count(*)", en: "count(*)" },
      { ko: "count(손님 표의 기본 키)", en: "count(primary key of the customer table)" },
      { ko: "count(1)", en: "count(1)" },
    ],
    answer: 0,
    explanation: {
      ko: "짝이 없는 줄에서는 주문 쪽 열만 빈칸이다. 나머지 셋은 그 줄을 한 건으로 센다.",
      en: "In a row without a partner, only the order columns are blank. The other three count that row as one.",
    },
  },
  {
    prompt: {
      ko: "count(열) 과 count(*) 의 답이 같으려면 무엇이 맞아야 할까요?",
      en: "What has to be true for count(column) to give the same answer as count(*)?",
    },
    choices: [
      { ko: "그 열의 값이 모두 서로 달라야 한다", en: "All values in the column are different" },
      { ko: "그 열의 값이 모두 숫자여야 한다", en: "All values in the column are numbers" },
      { ko: "그 열에 NULL 이 없어야 한다", en: "The column has no NULL" },
      { ko: "그 열에 0 이 없어야 한다", en: "The column has no 0" },
    ],
    answer: 2,
    explanation: {
      ko: "count(열) 은 NULL 인 줄만 건너뛴다. 값이 겹치거나 0 이어도 센다.",
      en: "count(column) only skips rows where the value is NULL. Repeated values and zeros are counted.",
    },
  },
];
