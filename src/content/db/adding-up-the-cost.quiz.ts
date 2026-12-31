// "비용 숫자는 무엇을 더한 것일까" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ADDING_UP_THE_COST_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "1,000페이지에 10만 줄이 든 표를 조건 없이 통째로 읽는다. 단가는 PostgreSQL 의 처음 값이다. 비용은 얼마로 적히나?",
      en: "A table holds 100,000 rows in 1,000 pages, and we read all of it with no condition. The prices are PostgreSQL's defaults. What cost does the plan show?",
    },
    choices: [
      { ko: "1,000", en: "1,000" },
      { ko: "4,000", en: "4,000" },
      { ko: "2,000", en: "2,000" },
      { ko: "101,000", en: "101,000" },
    ],
    answer: 2,
    explanation: {
      ko: "이어서 읽는 페이지가 1,000 x 1, 줄을 다루는 값이 100,000 x 0.01 = 1,000 입니다. 둘을 더해 2,000 입니다.",
      en: "Pages read in sequence cost 1,000 x 1, and handling the rows costs 100,000 x 0.01 = 1,000. Together that is 2,000.",
    },
  },
  {
    prompt: {
      ko: "같은 표에 조건 하나를 붙였더니 열 줄만 나왔다. 색인은 쓰지 않고 여전히 통째로 읽는다. 비용은 어떻게 되나?",
      en: "We add one condition to the query on the same table, and only ten rows come out. It is still a full read, with no index. What happens to the cost?",
    },
    choices: [
      { ko: "견주는 값이 더해져 늘어난다", en: "It goes up by the price of the comparisons" },
      { ko: "나온 줄이 적으니 크게 줄어든다", en: "It drops a lot, since few rows come out" },
      { ko: "읽는 양이 같으니 똑같다", en: "It stays the same, since just as much is read" },
      { ko: "열 줄을 다루는 값만 남는다", en: "Only the price of handling ten rows is left" },
    ],
    answer: 0,
    explanation: {
      ko: "페이지와 줄은 그대로 모두 읽고, 줄마다 견주는 일이 하나 늘었습니다. 100,000 x 0.0025 = 250 이 더해집니다.",
      en: "All the pages and rows are still read, and each row now needs one more comparison. That adds 100,000 x 0.0025 = 250.",
    },
  },
  {
    prompt: {
      ko: "질의 A 의 비용은 500, 전혀 다른 질의 B 의 비용은 1,000 이라고 나왔다. 여기서 알 수 있는 것은?",
      en: "Query A shows a cost of 500, and a completely different query B shows 1,000. What does that tell us?",
    },
    choices: [
      { ko: "A 가 두 배 빨리 끝난다", en: "A finishes twice as fast" },
      { ko: "A 는 500ms, B 는 1,000ms 가 걸린다", en: "A takes 500 ms and B takes 1,000 ms" },
      { ko: "B 가 줄을 두 배 많이 내보낸다", en: "B returns twice as many rows" },
      {
        ko: "어느 쪽이 얼마나 빠를지는 알 수 없다",
        en: "Not which one is faster, or by how much",
      },
    ],
    answer: 3,
    explanation: {
      ko: "비용은 한 질의를 처리하는 여러 계획을 견주려고 매긴 점수입니다. 시간이 아니어서, 다른 질의와 맞대어 어느 쪽이 빠른지 알 수는 없습니다.",
      en: "A cost is a score for comparing the plans of one query. It is not a time, so it cannot tell you which of two different queries is faster.",
    },
  },
  {
    prompt: {
      ko: "자료가 모두 메모리에 있어 `random_page_cost` 를 4에서 1.1로 낮췄다. 다른 설정은 그대로다. 어떤 계획의 비용이 가장 크게 줄어드나?",
      en: "All the data is in memory, so we lower `random_page_cost` from 4 to 1.1 and leave the other settings alone. Which plan's cost drops the most?",
    },
    choices: [
      { ko: "표를 처음부터 끝까지 읽는 계획", en: "One that reads the table from start to end" },
      {
        ko: "색인을 따라 흩어진 페이지를 많이 찾아가는 계획",
        en: "One that follows an index to many scattered pages",
      },
      { ko: "모두 똑같은 비율로 줄어든다", en: "They all drop by the same ratio" },
      { ko: "줄을 많이 견주는 계획", en: "One that compares many rows" },
    ],
    answer: 1,
    explanation: {
      ko: "낮춘 것은 띄엄띄엄 읽는 페이지의 단가뿐입니다. 색인을 하나씩 따라가는 계획은 그런 페이지가 많아 크게 싸지고, 통째로 읽는 비용은 그대로입니다.",
      en: "Only the price of pages read out of sequence went down. A plan that follows an index one by one reads many of those, so it gets much cheaper, while a full read costs the same as before.",
    },
  },
];
