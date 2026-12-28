// "여러 열의 색인: 앞의 열부터 차례로" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-003)
import type { QuizQuestion } from "@/lib/quiz";

export const MULTICOLUMN_INDEX_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "(손님, 날짜) 의 차례로 만든 색인에는 항목이 어떻게 놓일까요? 괄호 안은 손님 번호와 날짜입니다.",
      en: "How are the entries placed in an index on (customer, day)? The parentheses show the customer number and the day.",
    },
    choices: [
      { ko: "(25, 2) (7, 5) (18, 5) (7, 9)", en: "(25, 2) (7, 5) (18, 5) (7, 9)" },
      { ko: "(7, 5) (7, 9) (18, 5) (25, 2)", en: "(7, 5) (7, 9) (18, 5) (25, 2)" },
      { ko: "(7, 9) (7, 5) (18, 5) (25, 2)", en: "(7, 9) (7, 5) (18, 5) (25, 2)" },
      { ko: "(7, 5) (18, 5) (25, 2) (7, 9)", en: "(7, 5) (18, 5) (25, 2) (7, 9)" },
    ],
    answer: 1,
    explanation: {
      ko: "손님 번호로 먼저 줄을 세우고, 손님이 같은 (7, 5) 와 (7, 9) 만 날짜의 차례로 놓는다. 25번의 2일은 가장 이른 날짜여도 맨 뒤에 있다.",
      en: "The customer number decides the order first, and only (7, 5) and (7, 9), with the same customer, are ordered by the day. Day 2 of customer 25 is the earliest day, and yet it comes last.",
    },
  },
  {
    prompt: {
      ko: "가게마다 날짜의 범위를 정해 판매 기록을 찾는 질의가 많습니다. '가게 = 7 이고 날짜가 5월 1일부터 31일까지' 같은 것입니다. B-트리 색인을 하나 만든다면 어느 것이 가장 알맞을까요?",
      en: "Many queries look up the sales of one shop over a range of days, such as shop = 7 and a day from May 1 to May 31. Which single B-tree index suits them best?",
    },
    choices: [
      { ko: "(가게, 날짜)", en: "(shop, day)" },
      { ko: "(날짜, 가게)", en: "(day, shop)" },
      { ko: "(날짜)", en: "(day)" },
      { ko: "어느 것이든 같다", en: "It makes no difference" },
    ],
    answer: 0,
    explanation: {
      ko: "'같다' 로 묻는 가게를 앞에 두면 7번 가게의 5월이 한데 이어진다. 날짜를 앞에 두면 5월의 다른 가게들이 사이에 낀다.",
      en: "With the shop, compared with equals, in front, May of shop 7 sits in one stretch. With the day in front, all the other shops of May are in between.",
    },
  },
  {
    prompt: {
      ko: "(손님, 날짜) 색인 하나만 있고 손님은 10만 명입니다. 이 색인이 가장 도움이 되지 않는 질의는 어느 것일까요?",
      en: "There is only an index on (customer, day), and there are 100,000 customers. Which query does the index help the least?",
    },
    choices: [
      { ko: "25번 손님의 주문 모두", en: "All orders of customer 25" },
      { ko: "25번 손님의 5월 10일 주문", en: "The orders of customer 25 on May 10" },
      { ko: "25번 손님의 가장 최근 주문 하나", en: "The latest order of customer 25" },
      {
        ko: "손님을 가리지 않은 5월 10일의 주문 모두",
        en: "All orders on May 10, whoever the customer is",
      },
    ],
    answer: 3,
    explanation: {
      ko: "앞의 열을 모르면 5월 10일이 손님마다 흩어져 있다. 손님이 10만 명이면 손님마다 한 번씩 건너뛰며 찾는 것도 이득이 없다.",
      en: "Without the first column, May 10 is scattered over the customers. With 100,000 of them, skipping from customer to customer does not pay off either.",
    },
  },
  {
    prompt: {
      ko: "(손님, 날짜) 색인이 이미 있습니다. 다음 가운데 따로 만들지 않아도 대개 괜찮은 색인은 어느 것일까요?",
      en: "An index on (customer, day) already exists. Which of these can you usually do without?",
    },
    choices: [
      { ko: "(날짜)", en: "(day)" },
      { ko: "(날짜, 금액)", en: "(day, amount)" },
      { ko: "(손님)", en: "(customer)" },
      { ko: "(금액)", en: "(amount)" },
    ],
    answer: 2,
    explanation: {
      ko: "손님이 앞의 열이라, 손님만 묻는 질의도 (손님, 날짜) 색인에서 한데 모인 부분만 읽으면 된다. 날짜나 금액으로 찾는 질의에는 이 색인이 그만큼 도움이 되지 않는다.",
      en: "The customer is the first column, so a query on the customer alone reads one stretch of the index on (customer, day). For queries on the day or the amount, that index does not help nearly as much.",
    },
  },
];
