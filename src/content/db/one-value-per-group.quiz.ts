// "무리마다 값이 하나" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-002)
import type { QuizQuestion } from "@/lib/quiz";

export const ONE_VALUE_PER_GROUP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "주문을 GROUP BY customer_id 로 묶었습니다. id 는 주문 표의 기본 키입니다. PostgreSQL 이 받아 주는 SELECT 는 무엇일까요?",
      en: "Orders are grouped with GROUP BY customer_id, and id is the primary key of the order table. Which SELECT does PostgreSQL accept?",
    },
    choices: [
      { ko: "SELECT customer_id, id", en: "SELECT customer_id, id" },
      { ko: "SELECT customer_id, price", en: "SELECT customer_id, price" },
      { ko: "SELECT customer_id, max(price)", en: "SELECT customer_id, max(price)" },
      { ko: "SELECT *", en: "SELECT *" },
    ],
    answer: 2,
    explanation: {
      ko: "묶은 열과 집계는 무리마다 값이 하나다. id 와 price 는 한 무리에 여럿일 수 있어 거절한다.",
      en: "The grouped column and an aggregate have one value per group. There may be several ids and prices in a group, so those are refused.",
    },
  },
  {
    prompt: {
      ko: "한 손님의 주문이 A(값 5)와 C(값 4)입니다. 묶어서 max(id) 와 max(price) 를 나란히 적으면 무엇이 나올까요?",
      en: "A customer has the orders A (price 5) and C (price 4). Grouped, what do max(id) and max(price) give side by side?",
    },
    choices: [
      { ko: "C 와 5", en: "C and 5" },
      { ko: "A 와 5", en: "A and 5" },
      { ko: "C 와 4", en: "C and 4" },
      { ko: "오류", en: "An error" },
    ],
    answer: 0,
    explanation: {
      ko: "max 는 열마다 따로 고른다. C 는 값이 4 이니, 나온 줄은 실제로 없는 주문이다.",
      en: "Each max picks on its own. C costs 4, so the row that comes out describes an order that does not exist.",
    },
  },
  {
    prompt: {
      ko: "손님 표의 기본 키 c.id 로만 묶었는데 c.name 도 적을 수 있습니다. 왜 그럴까요?",
      en: "We only grouped by c.id, the primary key of the customer table, and can still write c.name. Why?",
    },
    choices: [
      {
        ko: "이름은 글자라서 집계가 필요 없어서",
        en: "Because names are text and need no aggregate",
      },
      { ko: "이름이 겹치는 손님이 없어서", en: "Because no two customers share a name" },
      {
        ko: "데이터베이스가 이름을 아무거나 골라서",
        en: "Because the database picks any name it likes",
      },
      {
        ko: "번호가 같으면 같은 손님이라 이름도 하나뿐이라서",
        en: "Because the same number means the same customer, and so a single name",
      },
    ],
    answer: 3,
    explanation: {
      ko: "기본 키가 정해지면 그 줄의 다른 열도 정해진다. 이름이 같은 손님이 있어도 번호가 달라 다른 무리다.",
      en: "Once the primary key is fixed, so are the other columns of that row. Two customers with the same name have different numbers and are in different groups.",
    },
  },
  {
    prompt: {
      ko: "손님마다 가장 큰 값을 구해 주문 표와 손님 번호와 값으로 다시 이었습니다. 한 손님에게 값이 7 로 가장 큰 주문이 둘이면 그 손님은 몇 줄 나올까요?",
      en: "We find the largest price per customer and join it back to the orders by customer number and price. One customer has two orders tied for the largest at 7. How many rows does that customer get?",
    },
    choices: [
      { ko: "0줄", en: "0" },
      { ko: "2줄", en: "2" },
      { ko: "1줄", en: "1" },
      { ko: "오류가 난다", en: "An error" },
    ],
    answer: 1,
    explanation: {
      ko: "값이 7 인 주문이 둘 다 짝이 된다. 하나만 원하면 무엇으로 고를지 더 정해야 한다.",
      en: "Both orders with a price of 7 match. If you want just one, you have to decide how to choose between them.",
    },
  },
];
