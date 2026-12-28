// "절의 차례" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-002)
import type { QuizQuestion } from "@/lib/quiz";

export const SELECT_CLAUSE_ORDER_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "질의에 SELECT, FROM, WHERE, GROUP BY, HAVING 을 이 차례로 적었습니다. 뜻으로 일하는 차례는 무엇일까요?",
      en: "A query is written with SELECT, FROM, WHERE, GROUP BY and HAVING, in that order. Logically, in what order do they work?",
    },
    choices: [
      { ko: "SELECT, FROM, WHERE, GROUP BY, HAVING", en: "SELECT, FROM, WHERE, GROUP BY, HAVING" },
      { ko: "FROM, SELECT, WHERE, GROUP BY, HAVING", en: "FROM, SELECT, WHERE, GROUP BY, HAVING" },
      { ko: "FROM, WHERE, GROUP BY, HAVING, SELECT", en: "FROM, WHERE, GROUP BY, HAVING, SELECT" },
      { ko: "WHERE, FROM, HAVING, GROUP BY, SELECT", en: "WHERE, FROM, HAVING, GROUP BY, SELECT" },
    ],
    answer: 2,
    explanation: {
      ko: "맨 앞에 적은 SELECT 만 뒤로 가고 나머지는 적은 차례 그대로다.",
      en: "Only SELECT, written first, moves to the end. The others keep the order they are written in.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 SELECT price * 2 AS twice FROM orders WHERE twice > 10 은 오류입니다. 왜 그럴까요?",
      en: "In PostgreSQL, SELECT price * 2 AS twice FROM orders WHERE twice > 10 is an error. Why?",
    },
    choices: [
      {
        ko: "WHERE 를 할 때는 twice 라는 이름이 아직 없어서",
        en: "When WHERE runs, the name twice does not exist yet",
      },
      { ko: "WHERE 에는 곱셈을 적을 수 없어서", en: "WHERE cannot contain a multiplication" },
      { ko: "이름을 지을 때 AS 를 쓸 수 없어서", en: "AS cannot be used to name a column" },
      { ko: "값이 10 보다 큰 주문이 없어서", en: "No order costs more than 10" },
    ],
    answer: 0,
    explanation: {
      ko: "이름은 SELECT 에서 생기고 WHERE 는 그보다 먼저다. WHERE price * 2 > 10 이라고 셈을 그대로 적거나 한 번 감싼다.",
      en: "The name is made in SELECT, and WHERE comes before that. Write the calculation, WHERE price * 2 > 10, or wrap the query.",
    },
  },
  {
    prompt: {
      ko: "가장 비싼 주문 둘을 얻는 질의는 무엇일까요?",
      en: "Which query gives the two priciest orders?",
    },
    choices: [
      { ko: "SELECT * FROM orders LIMIT 2", en: "SELECT * FROM orders LIMIT 2" },
      {
        ko: "SELECT * FROM (SELECT * FROM orders LIMIT 2) t ORDER BY price DESC",
        en: "SELECT * FROM (SELECT * FROM orders LIMIT 2) t ORDER BY price DESC",
      },
      {
        ko: "SELECT * FROM orders ORDER BY price LIMIT 2",
        en: "SELECT * FROM orders ORDER BY price LIMIT 2",
      },
      {
        ko: "SELECT * FROM orders ORDER BY price DESC LIMIT 2",
        en: "SELECT * FROM orders ORDER BY price DESC LIMIT 2",
      },
    ],
    answer: 3,
    explanation: {
      ko: "값이 큰 차례로 세운 다음 앞의 둘을 남긴다. 둘째 질의는 아무 둘이나 먼저 고른 다음 그 둘을 늘어놓을 뿐이다.",
      en: "Line them up from the largest price, then keep the first two. The second query takes any two first and merely sorts those.",
    },
  },
  {
    prompt: {
      ko: "SELECT customer_id, sum(price) AS total 로 시작하는 질의가 있습니다. PostgreSQL 에서 total 이라는 이름을 그대로 쓸 수 있는 곳은 어디일까요?",
      en: "A query starts with SELECT customer_id, sum(price) AS total. Where can PostgreSQL use the name total as it is?",
    },
    choices: [
      { ko: "WHERE total >= 8", en: "WHERE total >= 8" },
      { ko: "ORDER BY total", en: "ORDER BY total" },
      { ko: "HAVING total >= 8", en: "HAVING total >= 8" },
      { ko: "WHERE 와 HAVING 모두", en: "Both WHERE and HAVING" },
    ],
    answer: 1,
    explanation: {
      ko: "ORDER BY 는 SELECT 다음이라 이름이 이미 있다. HAVING 에는 sum(price) >= 8 이라고 적는다.",
      en: "ORDER BY comes after SELECT, so the name is there. In HAVING, write sum(price) >= 8.",
    },
  },
];
