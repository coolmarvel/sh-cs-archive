// "중첩 루프 조인" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-010)
import type { QuizQuestion } from "@/lib/quiz";

export const NESTED_LOOP_JOIN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "바깥 표가 5줄, 안쪽 표가 200줄입니다. 색인 없이 안쪽을 매번 모두 훑으면 모두 몇 번 견줄까요?",
      en: "The outer table has 5 rows and the inner one 200. Without an index, scanning the whole inner table each time, how many comparisons are made?",
    },
    choices: [
      { ko: "5번", en: "5" },
      { ko: "205번", en: "205" },
      { ko: "1,000번", en: "1,000" },
      { ko: "40,000번", en: "40,000" },
    ],
    answer: 2,
    explanation: {
      ko: "바깥 한 줄마다 안쪽 200줄을 다 본다. 5 x 200 = 1,000번이다.",
      en: "For each outer row we look at all 200 inner rows. That is 5 x 200 = 1,000.",
    },
  },
  {
    prompt: {
      ko: "같은 두 표에서 안쪽의 잇는 열에 색인이 생겼습니다. 바깥 5줄에 모두 번호가 있다면 색인에 몇 번 물을까요? 찾은 답은 적어 두지 않습니다.",
      en: "Now the inner table of the same two gets an index on the join column. All 5 outer rows have a number, and answers are not saved. How many times do we ask the index?",
    },
    choices: [
      { ko: "5번", en: "5 times" },
      { ko: "1번", en: "Once" },
      { ko: "200번", en: "200 times" },
      { ko: "1,000번", en: "1,000 times" },
    ],
    answer: 0,
    explanation: {
      ko: "바깥 한 줄마다 한 번씩 묻는다. 안쪽이 200줄이어도 묻는 횟수는 바깥의 줄 수다.",
      en: "Once for each outer row. However many rows the inner table has, the number of lookups is the number of outer rows.",
    },
  },
  {
    prompt: {
      ko: "손님은 10만 명이고, 어제 들어온 주문 20건에 이름을 붙이려 합니다. 두 표의 필요한 열에는 색인이 있습니다. 중첩 루프라면 어느 쪽을 바깥에 두는 것이 좋을까요?",
      en: "There are 100,000 customers, and we want names for the 20 orders that came in yesterday. Both tables have the indexes they need. For a nested loop, what should go outside?",
    },
    choices: [
      {
        ko: "손님. 큰 표를 한 번만 읽고 끝낼 수 있어서",
        en: "The customers, so that the big table is read only once",
      },
      {
        ko: "손님. 이름이 손님 표에 있어서",
        en: "The customers, because that is where the names are",
      },
      {
        ko: "어느 쪽이든 같다. 결과가 같아서",
        en: "Either one, because the result is the same",
      },
      {
        ko: "어제 주문. 안쪽을 20번만 찾으면 돼서",
        en: "Yesterday's orders, because the inner table then takes only 20 lookups",
      },
    ],
    answer: 3,
    explanation: {
      ko: "찾는 횟수는 바깥의 줄 수다. 손님을 바깥에 두면 주문이 없는 손님까지 10만 번을 찾는다.",
      en: "The number of lookups is the number of outer rows. With the customers outside there would be 100,000 of them, even for customers without an order.",
    },
  },
  {
    prompt: {
      ko: "'주문의 값이 덤의 기준 값 이상' 이라는 조건 하나로 두 표를 잇습니다. 중첩 루프로 할 수 있는 까닭은 무엇일까요?",
      en: "Two tables are joined on a single condition: the price of the order is at least the minimum for a gift. Why can a nested loop do this?",
    },
    choices: [
      {
        ko: "조건을 '같다' 로 바꿔서 찾기 때문",
        en: "It turns the condition into 'equal' first",
      },
      {
        ko: "두 줄을 직접 견주어 조건을 묻기 때문",
        en: "It compares the two rows directly, whatever the condition is",
      },
      { ko: "두 표를 먼저 정렬하기 때문", en: "It sorts both tables first" },
      {
        ko: "안쪽 표를 해시 표로 만들기 때문",
        en: "It builds a hash table from the inner table",
      },
    ],
    answer: 1,
    explanation: {
      ko: "한 줄씩 들고 상대 줄에 조건을 물어보는 방법이라 '이상' 이어도 된다. 해시 조인은 '같다' 로 견주는 열이 있어야 한다.",
      en: "It holds one row and asks the condition of each row on the other side, so 'at least' works too. A hash join needs a column compared with 'equal'.",
    },
  },
];
