// "있는지만 묻기" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-001)
import type { QuizQuestion } from "@/lib/quiz";

export const EXISTS_AND_NOT_IN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "EXISTS 로 '주문한 적이 있는 손님' 을 고릅니다. 주문이 5건인 손님은 결과에 몇 번 나올까요?",
      en: "We use EXISTS to pick the customers who have ordered. How many times does a customer with 5 orders appear?",
    },
    choices: [
      { ko: "0번", en: "0 times" },
      { ko: "1번", en: "Once" },
      { ko: "2번", en: "Twice" },
      { ko: "5번", en: "5 times" },
    ],
    answer: 1,
    explanation: {
      ko: "손님 한 줄마다 있는지 없는지만 묻는다. 다섯 번 나오는 것은 조인했을 때다.",
      en: "For each customer row we only ask whether there is one. A join is what would list the customer 5 times.",
    },
  },
  {
    prompt: {
      ko: "4 NOT IN (1, 2, NULL) 의 답은 무엇일까요?",
      en: "What is the answer of 4 NOT IN (1, 2, NULL)?",
    },
    choices: [
      { ko: "참", en: "True" },
      { ko: "거짓", en: "False" },
      { ko: "오류", en: "An error" },
      { ko: "모름", en: "Unknown" },
    ],
    answer: 3,
    explanation: {
      ko: "1과 2와는 다르지만 NULL 과 다른지는 모른다. 참 AND 참 AND 모름은 모름이다.",
      en: "4 is different from 1 and 2, but we cannot tell about NULL. True AND true AND unknown is unknown.",
    },
  },
  {
    prompt: {
      ko: "그렇다면 2 NOT IN (1, 2, NULL) 의 답은 무엇일까요?",
      en: "Then what is the answer of 2 NOT IN (1, 2, NULL)?",
    },
    choices: [
      { ko: "거짓", en: "False" },
      { ko: "참", en: "True" },
      { ko: "모름", en: "Unknown" },
      { ko: "오류", en: "An error" },
    ],
    answer: 0,
    explanation: {
      ko: "목록에 2가 있으니 '2와 다른가' 가 거짓이다. 거짓이 하나라도 있으면 AND 는 거짓이다.",
      en: "2 is in the list, so 'different from 2?' is false. One false is enough to make an AND false.",
    },
  },
  {
    prompt: {
      ko: "손님 번호가 NULL 인 주문이 있어도 NOT EXISTS 는 바라던 답을 냅니다. 왜 그럴까요?",
      en: "Even if some orders have NULL as the customer number, NOT EXISTS gives the answer we want. Why?",
    },
    choices: [
      {
        ko: "NULL 인 주문을 표에서 먼저 지워서",
        en: "It deletes the orders with NULL from the table first",
      },
      { ko: "NULL 을 0번 손님으로 쳐서", en: "It treats NULL as customer number 0" },
      {
        ko: "참인 주문이 있는지만 보는데, 모름은 참이 아니라서",
        en: "It only looks for an order that is true, and unknown is not true",
      },
      {
        ko: "NULL 이 있으면 NOT IN 으로 바꿔 실행해서",
        en: "It switches to NOT IN when there is a NULL",
      },
    ],
    answer: 2,
    explanation: {
      ko: "괄호 안의 WHERE 에서 모름인 주문은 걸러진다. 남은 줄이 없으면 '없다' 가 참이 된다.",
      en: "The WHERE in parentheses drops the orders that are unknown. If no row is left, 'there is none' is true.",
    },
  },
];
