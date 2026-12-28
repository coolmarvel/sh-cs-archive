// "해시 조인" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-010)
import type { QuizQuestion } from "@/lib/quiz";

export const HASH_JOIN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "손님 10만 줄과 주문 100만 줄을 손님 번호로 해시 조인합니다. 해시 표에는 보통 어느 쪽을 담을까요?",
      en: "100,000 customers and a million orders are hash-joined by customer number. Which side normally goes into the hash table?",
    },
    choices: [
      { ko: "주문. 줄이 많은 쪽이라서", en: "The orders, because there are more of them" },
      {
        ko: "손님. 작은 쪽이라 메모리가 적게 들어서",
        en: "The customers, because the smaller side takes less memory",
      },
      { ko: "양쪽 다. 둘 다 찾아야 해서", en: "Both, because both have to be searched" },
      {
        ko: "어느 쪽도 아니다. 색인을 쓴다",
        en: "Neither. It uses an index",
      },
    ],
    answer: 1,
    explanation: {
      ko: "작은 쪽을 담고, 큰 쪽은 한 줄씩 읽으며 묻고 지나간다. 색인은 없어도 된다.",
      en: "The smaller side goes in. The larger side is read row by row, asks, and moves on. No index is needed.",
    },
  },
  {
    prompt: {
      ko: "1,000줄인 표와 50,000줄인 표를 해시 조인합니다. 메모리가 넉넉할 때 두 표에서 읽는 줄은 모두 몇일까요?",
      en: "A table of 1,000 rows and one of 50,000 are hash-joined with plenty of memory. How many rows are read from the two tables in all?",
    },
    choices: [
      { ko: "1,000줄", en: "1,000" },
      { ko: "50,000줄", en: "50,000" },
      { ko: "5천만 줄", en: "50 million" },
      { ko: "51,000줄", en: "51,000" },
    ],
    answer: 3,
    explanation: {
      ko: "두 표를 한 번씩만 읽는다. 1,000 + 50,000 = 51,000줄이다. 5천만은 모두 견줄 때의 횟수다.",
      en: "Each table is read once: 1,000 + 50,000 = 51,000. Fifty million would be the count if we compared every pair.",
    },
  },
  {
    prompt: {
      ko: "다음 가운데 이 조건 하나만으로는 해시 조인을 할 수 없는 것은 무엇일까요?",
      en: "Which of these conditions, on its own, cannot be used for a hash join?",
    },
    choices: [
      {
        ko: "주문의 값이 덤의 기준 값 이상",
        en: "The price of the order is at least the minimum for the gift",
      },
      {
        ko: "주문의 손님 번호가 손님의 번호와 같다",
        en: "The order's customer number equals the customer's number",
      },
      {
        ko: "주문의 날짜가 휴일의 날짜와 같다",
        en: "The date of the order equals the date of a holiday",
      },
      {
        ko: "배송의 주문 번호가 주문의 번호와 같다",
        en: "The delivery's order number equals the number of the order",
      },
    ],
    answer: 0,
    explanation: {
      ko: "'이상' 이면 맞는 줄이 여러 칸에 흩어져 있어 한 칸만 봐서는 찾을 수 없다. 번호든 날짜든 '같다' 면 된다.",
      en: "With 'at least', the matching rows are spread over many slots, so one slot is not enough. Numbers or dates, 'equal' works.",
    },
  },
  {
    prompt: {
      ko: "메모리가 모자라 손님을 번호의 홀짝으로 두 조각 냈습니다. 주문은 어떻게 나눠야 할까요?",
      en: "Memory is short, so the customers are split into two pieces, odd and even numbers. How should the orders be split?",
    },
    choices: [
      { ko: "주문 번호의 홀짝으로", en: "By odd and even order numbers" },
      { ko: "앞의 절반과 뒤의 절반으로", en: "Into a first half and a second half" },
      {
        ko: "주문에 적힌 손님 번호의 홀짝으로",
        en: "By odd and even customer numbers on the orders",
      },
      {
        ko: "나누지 않는다. 조각마다 주문을 모두 다시 읽는 수밖에 없다",
        en: "Not at all. Every piece has to read all the orders again",
      },
    ],
    answer: 2,
    explanation: {
      ko: "같은 규칙으로 나눠야 짝이 될 두 줄이 늘 같은 조각에 들어간다. 그래야 한 조각씩 따로 이을 수 있다.",
      en: "Only with the same rule do two rows that match always end up in the same piece. That is what lets us join one piece at a time.",
    },
  },
];
