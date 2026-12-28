// "WHERE 와 HAVING" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-002)
import type { QuizQuestion } from "@/lib/quiz";

export const WHERE_VERSUS_HAVING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "주문을 손님별로 묶어 합계가 8 이상인 손님만 보려고 합니다. 조건을 어떻게 적을까요?",
      en: "We group orders by customer and only want customers whose total is 8 or more. How do we write the condition?",
    },
    choices: [
      { ko: "WHERE price >= 8", en: "WHERE price >= 8" },
      { ko: "WHERE sum(price) >= 8", en: "WHERE sum(price) >= 8" },
      { ko: "GROUP BY sum(price) >= 8", en: "GROUP BY sum(price) >= 8" },
      { ko: "HAVING sum(price) >= 8", en: "HAVING sum(price) >= 8" },
    ],
    answer: 3,
    explanation: {
      ko: "합계는 묶은 뒤에야 나오므로 HAVING 에 적는다. WHERE price >= 8 은 한 건이 8 이상인 주문만 남긴다.",
      en: "The total only exists after grouping, so it goes in HAVING. WHERE price >= 8 would keep single orders of 8 or more.",
    },
  },
  {
    prompt: {
      ko: "1번 손님의 주문은 값이 5 와 4 인 둘입니다. WHERE price >= 5 로 거른 다음 손님별로 count(*) 를 내면 1번은 얼마일까요?",
      en: "Customer 1 has two orders, priced 5 and 4. If we filter with WHERE price >= 5 and then take count(*) per customer, what does customer 1 get?",
    },
    choices: [
      { ko: "2", en: "2" },
      { ko: "1", en: "1" },
      { ko: "0", en: "0" },
      { ko: "1번은 나오지 않는다", en: "Customer 1 does not appear" },
    ],
    answer: 1,
    explanation: {
      ko: "값이 4 인 주문은 묶기 전에 빠져 세지 않는다. 하나가 남아 있으니 1번 무리는 나온다.",
      en: "The order priced 4 is dropped before grouping and is not counted. One order is left, so the group does appear.",
    },
  },
  {
    prompt: {
      ko: "WHERE count(*) >= 2 라고 적으면 왜 오류가 날까요?",
      en: "Why is WHERE count(*) >= 2 an error?",
    },
    choices: [
      {
        ko: "WHERE 는 묶기 전에 줄마다 묻는데, 그때는 셀 무리가 없어서",
        en: "WHERE asks each row before grouping, when there is no group to count",
      },
      {
        ko: "count(*) 는 SELECT 에만 적을 수 있어서",
        en: "count(*) can only be written in SELECT",
      },
      { ko: "WHERE 에는 숫자를 견주는 조건을 적을 수 없어서", en: "WHERE cannot compare numbers" },
      { ko: "두 건 이상인 무리가 하나도 없어서", en: "No group has two or more" },
    ],
    answer: 0,
    explanation: {
      ko: "세는 일은 WHERE 를 지난 줄을 묶은 뒤에 한다. 그래서 건수의 조건은 HAVING 에 적는다.",
      en: "Counting happens after the rows that passed WHERE have been grouped. A condition on the count goes in HAVING.",
    },
  },
  {
    prompt: {
      ko: "손님별로 묶으면서 customer_id = 1 이라는 조건을 WHERE 에 적을 때와 HAVING 에 적을 때, 결과는 어떻게 다를까요?",
      en: "Grouping by customer, we could write the condition customer_id = 1 in WHERE or in HAVING. How do the results differ?",
    },
    choices: [
      { ko: "WHERE 에 적으면 건수가 줄어든다", en: "With WHERE, the count is smaller" },
      { ko: "HAVING 에 적으면 오류가 난다", en: "With HAVING, it is an error" },
      {
        ko: "결과는 같고, WHERE 에 적으면 묶을 줄이 준다",
        en: "The result is the same, and WHERE leaves fewer rows to group",
      },
      { ko: "HAVING 에 적으면 다른 손님도 나온다", en: "With HAVING, other customers appear too" },
    ],
    answer: 2,
    explanation: {
      ko: "묶은 열은 무리 안에서 모두 같아, 줄마다 묻든 무리마다 묻든 답이 같다. 먼저 거르는 편이 일이 적다.",
      en: "The grouped column is the same throughout a group, so asking rows or groups gives the same answer. Filtering first is less work.",
    },
  },
];
