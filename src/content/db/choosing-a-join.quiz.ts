// "데이터베이스는 조인 방법을 어떻게 고를까" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-010)
import type { QuizQuestion } from "@/lib/quiz";

export const CHOOSING_A_JOIN_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "손님 10만 명의 표에 주문 5건을 이어 이름을 붙입니다. 손님 번호에 색인이 있습니다. 어느 방법이 가장 빨라 보이나요?",
      en: "Five orders are joined with a table of 100,000 customers to add the names. The customer number has an index. Which method looks fastest?",
    },
    choices: [
      {
        ko: "해시 조인. 손님 10만 명을 해시 표에 담는다",
        en: "A hash join that puts all 100,000 customers into a hash table",
      },
      {
        ko: "중첩 루프. 색인으로 다섯 번만 찾는다",
        en: "A nested loop that uses the index five times",
      },
      { ko: "병합 조인. 두 표를 모두 정렬한다", en: "A merge join that sorts both tables" },
      { ko: "세 방법의 시간이 거의 같다", en: "All three take about the same time" },
    ],
    answer: 1,
    explanation: {
      ko: "다섯 번 찾으면 끝나는 일이다. 나머지 둘은 필요 없는 손님까지 읽는다.",
      en: "Five lookups and it is done. The other two read customers that nobody asked for.",
    },
  },
  {
    prompt: {
      ko: "실행 계획에 비용(cost)이 4,200 이라고 적혀 있습니다. 이 수를 같은 질의의 다른 계획의 비용과 견주면 무엇을 알 수 있을까요?",
      en: "A plan says its cost is 4,200. What can we tell by comparing it with the cost of another plan for the same query?",
    },
    choices: [
      { ko: "어느 쪽이 몇 초 더 걸리는지", en: "How many seconds longer one of them takes" },
      { ko: "어느 쪽이 줄을 더 많이 돌려주는지", en: "Which of the two returns more rows" },
      { ko: "어느 쪽의 통계가 더 새것인지", en: "Which of the two has newer statistics" },
      {
        ko: "데이터베이스가 어느 쪽을 더 싸게 어림했는지",
        en: "Which of the two the database guesses to be cheaper",
      },
    ],
    answer: 3,
    explanation: {
      ko: "비용은 계획끼리 견주려고 매긴 점수다. 시간도 줄 수도 아니다.",
      en: "A cost is a score for comparing plans with each other. It is neither a time nor a number of rows.",
    },
  },
  {
    prompt: {
      ko: "느린 질의를 들여다보니 중첩 루프의 바깥쪽이 어림으로는 3줄인데 실제로는 40만 줄입니다. 무엇부터 해 볼까요?",
      en: "A slow query uses a nested loop. The outer side was guessed at 3 rows and turned out to have 400,000. What do we try first?",
    },
    choices: [
      {
        ko: "그 표의 통계를 새로 내고 계획을 다시 본다",
        en: "Collect new statistics for that table and look at the plan again",
      },
      { ko: "작업 메모리를 두 배로 늘린다", en: "Double the working memory" },
      { ko: "SQL 에 적은 표의 차례를 바꾼다", en: "Change the order of the tables in the SQL" },
      { ko: "중첩 루프를 영영 쓰지 못하게 끈다", en: "Turn nested loops off for good" },
    ],
    answer: 0,
    explanation: {
      ko: "방법을 잘못 고른 까닭이 어림에 있다. 줄 수를 제대로 알면 대개 스스로 다른 방법을 고른다. 그래도 틀리면 조건끼리 얽혀 있는지 본다.",
      en: "The choice went wrong because of the guess. Once the row count is right, the database usually picks another method by itself. If the guess is still off, check whether the conditions depend on each other.",
    },
  },
  {
    prompt: {
      ko: "어제 통계를 낸 100만 줄짜리 표에 오늘 1만 줄이 들어왔고, 그 밖에 바뀐 것은 없습니다. PostgreSQL 의 기본 설정이면 통계는 어떻게 될까요?",
      en: "The statistics of a table of a million rows were collected yesterday. Today 10,000 new rows came in, and nothing else changed. What happens to the statistics with PostgreSQL's default settings?",
    },
    choices: [
      { ko: "한 줄이 들어올 때마다 새로 난다", en: "They are collected again for every new row" },
      { ko: "질의를 돌릴 때마다 새로 난다", en: "They are collected again for every query" },
      {
        ko: "바뀐 줄이 아직 적어서 스스로 새로 내지 않는다",
        en: "Too few rows have changed, so they are not collected again yet",
      },
      {
        ko: "표를 다시 만들어야만 새로 난다",
        en: "They are only collected again when the table is rebuilt",
      },
    ],
    answer: 2,
    explanation: {
      ko: "기준은 표의 10%에 50줄을 더한 100,050줄이다. 1만 줄이면 한참 모자라니, 오늘 것을 물을 때는 직접 내는 편이 안전하다.",
      en: "The threshold is 10% of the table plus 50 rows, which is 100,050. With 10,000 that is a long way off, so it is safer to collect them ourselves before asking about today.",
    },
  },
];
