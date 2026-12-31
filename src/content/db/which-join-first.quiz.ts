// "어느 표부터 이을까" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const WHICH_JOIN_FIRST_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "질의에는 `orders JOIN customers JOIN cities` 의 차례로 적었는데, 계획을 보니 도시와 손님을 먼저 이었다. 모두 안쪽 조인이다. 까닭은?",
      en: "The query says `orders JOIN customers JOIN cities` in that order, but the plan joins cities and customers first. All of them are inner joins. Why?",
    },
    choices: [
      {
        ko: "안쪽 조인은 차례를 바꿔도 답이 같아서, 비용이 가장 싼 차례를 고른 것이다",
        en: "Inner joins give the same answer in any order, so it picked the order with the lowest cost",
      },
      {
        ko: "적은 차례와 다르면 답도 다르므로 질의를 고쳐야 한다",
        en: "A different order means a different answer, so the query has to be fixed",
      },
      {
        ko: "표를 만든 차례대로 이은 것이다",
        en: "It joins tables in the order they were created",
      },
      { ko: "늘 뒤에 적은 표부터 잇는다", en: "It always starts with the table written last" },
    ],
    answer: 0,
    explanation: {
      ko: "질의는 무엇을 달라는 것인지만 말합니다. 답이 같은 차례 가운데 어느 것으로 할지는 비용을 견주어 정합니다.",
      en: "A query says only what is wanted. Among the orders that give the same answer, the database decides by comparing costs.",
    },
  },
  {
    prompt: {
      ko: "주문 100만 줄, 손님 10만 줄, 등급 5줄이 있다. 등급은 손님과 이어지고 손님은 주문과 이어진다. '최고 등급'(손님 100명)의 주문만 고를 때, 대개 싼 차례는?",
      en: "There are 1,000,000 orders, 100,000 customers, and 5 membership levels. Levels connect to customers, and customers to orders. We want only the orders of the top level, which has 100 customers. Which order is usually cheap?",
    },
    choices: [
      {
        ko: "주문과 손님을 잇고, 등급을 잇는다",
        en: "Join orders and customers, then add levels",
      },
      {
        ko: "주문과 등급을 잇고, 손님을 잇는다",
        en: "Join orders and levels, then add customers",
      },
      {
        ko: "등급과 손님을 잇고, 주문을 잇는다",
        en: "Join levels and customers, then add orders",
      },
      { ko: "어느 차례든 하는 일이 같다", en: "Every order does the same amount of work" },
    ],
    answer: 2,
    explanation: {
      ko: "등급과 손님을 먼저 이으면 100명만 남고, 그 사람들의 주문만 꺼내면 됩니다. 주문부터 이으면 100만 줄이 그대로 다음 일로 넘어가고, 등급과 주문에는 맞춰 볼 열이 없습니다.",
      en: "Joining levels and customers first leaves 100 customers, and only their orders have to be fetched. Starting with orders passes all 1,000,000 rows on, and levels and orders have no columns to match on.",
    },
  },
  {
    prompt: {
      ko: "표 네 개를 이을 때 가장 싼 길을 적어 둘 묶음은 많아야 몇 개인가? 표 하나짜리 묶음도 센다.",
      en: "When joining four tables, for how many sets at most is the cheapest way noted? Sets of a single table count too.",
    },
    choices: [
      { ko: "4", en: "4" },
      { ko: "15", en: "15" },
      { ko: "24", en: "24" },
      { ko: "120", en: "120" },
    ],
    answer: 1,
    explanation: {
      ko: "표마다 넣거나 빼는 두 가지이니 2 x 2 x 2 x 2 = 16가지이고, 하나도 넣지 않은 것을 빼면 15개입니다. 잇는 차례를 하나씩 세면 120가지입니다.",
      en: "Each table is either in or out, which gives 2 x 2 x 2 x 2 = 16 sets, and leaving out the empty one makes 15. Counting every way to join them gives 120.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 표 열두 개를 `JOIN` 으로 이은 질의가 느리다. 줄을 가장 많이 줄이는 조건은 맨 뒤에 적은 표에 걸려 있고, 설정은 처음 그대로다. 먼저 해 볼 만한 것은?",
      en: "In PostgreSQL, a query that joins twelve tables with `JOIN` is slow. The condition that removes the most rows is on the table written last, and the settings are the defaults. What is worth trying first?",
    },
    choices: [
      { ko: "`JOIN` 을 모두 `FULL JOIN` 으로 바꾼다", en: "Change every `JOIN` to `FULL JOIN`" },
      { ko: "`join_collapse_limit` 을 1 로 내린다", en: "Lower `join_collapse_limit` to 1" },
      {
        ko: "조건을 지우고 받은 쪽에서 거른다",
        en: "Drop the condition and filter after receiving the rows",
      },
      { ko: "그 표를 앞쪽으로 옮겨 적는다", en: "Move that table toward the front of the query" },
    ],
    answer: 3,
    explanation: {
      ko: "처음 설정으로는 앞의 여덟 표를 먼저 한 덩이로 잇습니다. 맨 뒤에 적은 표는 그 덩이가 다 만들어진 뒤에야 이어지므로, 앞쪽에 적어야 일찍 줄을 줄일 수 있습니다.",
      en: "With the default settings, the first eight tables are joined into one group first. A table written last can only be joined after that group is complete, so it has to be near the front to remove rows early.",
    },
  },
];
