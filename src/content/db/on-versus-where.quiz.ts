// "조건을 ON 에 둘까, WHERE 에 둘까" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-001)
import type { QuizQuestion } from "@/lib/quiz";

export const ON_VERSUS_WHERE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "5보다 싼 주문만 있는 손님도 있습니다. 손님을 한 명도 빠뜨리지 않고, 값이 5 이상인 주문만 옆에 붙이려면 어떻게 쓸까요?",
      en: "Some customers only have orders below 5. We want every customer, with only the orders of 5 or more beside them. How do we write it?",
    },
    choices: [
      {
        ko: "LEFT JOIN 하고 WHERE o.price >= 5",
        en: "LEFT JOIN, then WHERE o.price >= 5",
      },
      {
        ko: "JOIN 하고 ON 에 AND o.price >= 5",
        en: "JOIN, with AND o.price >= 5 in ON",
      },
      {
        ko: "LEFT JOIN 하고 ON 에 AND o.price >= 5",
        en: "LEFT JOIN, with AND o.price >= 5 in ON",
      },
      {
        ko: "LEFT JOIN 하고 WHERE o.price >= 5 OR o.id IS NULL",
        en: "LEFT JOIN, then WHERE o.price >= 5 OR o.id IS NULL",
      },
    ],
    answer: 2,
    explanation: {
      ko: "ON 에 두면 짝만 가려지고 손님은 남는다. 마지막 방법은 5보다 싼 주문만 있는 손님을 잃는다.",
      en: "In ON it only decides the pairs, and the customers stay. The last way loses customers whose orders are all below 5.",
    },
  },
  {
    prompt: {
      ko: "손님에 주문을 LEFT JOIN 하고 WHERE o.price >= 5 를 달았습니다. 주문이 없는 손님의 줄은 어떻게 될까요?",
      en: "We LEFT JOIN orders to customers and add WHERE o.price >= 5. What happens to the row of a customer without orders?",
    },
    choices: [
      {
        ko: "NULL >= 5 가 모름이라 빠진다",
        en: "NULL >= 5 is unknown, so the row goes",
      },
      { ko: "LEFT JOIN 이니 남는다", en: "It stays, because it is a LEFT JOIN" },
      {
        ko: "값을 0 으로 쳐서 거짓이 되어 빠진다",
        en: "The price counts as 0, so it is false and the row goes",
      },
      { ko: "NULL 을 견주어 오류가 난다", en: "Comparing NULL raises an error" },
    ],
    answer: 0,
    explanation: {
      ko: "채워 넣은 줄의 값은 0 이 아니라 NULL 이다. 견주면 모름이고, WHERE 는 참인 줄만 남긴다.",
      en: "The price in the added row is NULL, not 0. Comparing it gives unknown, and WHERE keeps only true rows.",
    },
  },
  {
    prompt: {
      ko: "손님 c 에 주문 o 를 LEFT JOIN 하면서 ON 에 AND c.id = 1 을 적었습니다. 주문이 둘 있는 2번 손님은 어떻게 나올까요?",
      en: "We LEFT JOIN orders o to customers c with AND c.id = 1 in ON. How does customer 2, who has two orders, come out?",
    },
    choices: [
      { ko: "나오지 않는다", en: "Not at all" },
      { ko: "주문 둘이 붙은 두 줄로 나온다", en: "In two rows, with the two orders" },
      { ko: "주문이 NULL 인 두 줄로 나온다", en: "In two rows, with NULL for the orders" },
      { ko: "주문이 NULL 인 한 줄로 나온다", en: "In one row, with NULL for the order" },
    ],
    answer: 3,
    explanation: {
      ko: "2번 손님에게는 ON 이 참인 짝이 하나도 없다. 짝이 없는 왼쪽 줄은 NULL 을 채워 한 번만 더해진다.",
      en: "For customer 2, ON is never true, so there is no pair. A left row without a pair is added once, filled with NULL.",
    },
  },
  {
    prompt: {
      ko: "LEFT 가 없는 그냥 JOIN 입니다. ON 에 있던 조건 하나를 WHERE 로 옮기면 어떻게 될까요?",
      en: "This is a plain JOIN, without LEFT. What happens if we move a condition from ON to WHERE?",
    },
    choices: [
      { ko: "줄이 줄어든다", en: "There are fewer rows" },
      { ko: "같은 줄이 나온다", en: "We get the same rows" },
      { ko: "줄이 늘어난다", en: "There are more rows" },
      { ko: "NULL 이 채워진 줄이 생긴다", en: "Rows filled with NULL appear" },
    ],
    answer: 1,
    explanation: {
      ko: "그냥 조인은 짝이 없는 줄을 채워 넣지 않는다. 짝을 지을 때 거르나 지은 뒤에 거르나 남는 짝은 같다.",
      en: "A plain join adds no rows for those without a partner. Whether we filter while pairing or afterwards, the same pairs remain.",
    },
  },
];
