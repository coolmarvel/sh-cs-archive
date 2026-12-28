// "색인이 지는 때: 흩어진 줄이 많으면 표를 통째로 읽는다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-003)
import type { QuizQuestion } from "@/lib/quiz";

export const WHEN_AN_INDEX_LOSES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "손님 번호에 색인이 있고, 한 손님의 주문은 표 곳곳에 흩어져 있습니다. 전체 줄의 절반을 고르는 질의가 색인을 쓰지 않고 표를 통째로 읽었습니다. 가장 그럴듯한 까닭은 무엇일까요?",
      en: "There is an index on customer numbers, and the orders of a customer are scattered all over the table. A query that picks half of the rows read the whole table and did not use the index. What is the most likely reason?",
    },
    choices: [
      { ko: "색인이 망가져 다시 지어야 한다", en: "The index is broken and has to be rebuilt" },
      {
        ko: "줄마다 표로 가면 같은 페이지를 거듭 읽어, 통째로 읽는 것보다 오래 걸린다",
        en: "Going to the table for each row reads the same pages again and again, which takes longer than reading everything",
      },
      {
        ko: "색인은 한 줄을 찾을 때만 쓸 수 있다",
        en: "An index can only be used to find a single row",
      },
      {
        ko: "줄이 많으면 색인에 빠진 줄이 생긴다",
        en: "With many rows, some of them are missing from the index",
      },
    ],
    answer: 1,
    explanation: {
      ko: "흩어진 줄은 거의 줄마다 한 번씩 표를 읽게 한다. 절반을 고르면 그 횟수가 표의 페이지 수를 훨씬 넘으니, 처음부터 끝까지 한 번 읽는 편이 빠르다.",
      en: "Scattered rows cost almost one read each. For half of the rows, that is far more than the number of pages in the table, so reading it once from start to end is faster.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 이 색인에서 자리를 모두 모은 다음 표를 페이지의 차례로 읽습니다. 하나씩 따라갈 때와 견주어 무엇이 달라질까요?",
      en: "PostgreSQL collects all the places from the index and then reads the table in page order. What is different from following the entries one by one?",
    },
    choices: [
      { ko: "표를 읽지 않아도 된다", en: "The table does not have to be read" },
      {
        ko: "줄이 색인의 차례대로 나온다",
        en: "The rows come out in the order of the index",
      },
      { ko: "얻는 줄의 수가 줄어든다", en: "Fewer rows are returned" },
      {
        ko: "같은 페이지를 한 번만 읽지만, 색인의 차례는 잃는다",
        en: "Each page is read only once, but the order of the index is lost",
      },
    ],
    answer: 3,
    explanation: {
      ko: "페이지의 차례로 놓았으니 한 페이지의 줄을 한꺼번에 얻는다. 그 대신 번호의 차례가 섞여서, 차례대로 달라고 하면 다시 정렬한다.",
      en: "Since the places are in page order, all the rows on a page are fetched together. The numbers are no longer in order, though, so if you ask for them in order, they have to be sorted again.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 새 손님의 주문 10만 줄을 한꺼번에 넣고 바로 그 손님을 찾았습니다. 실행 계획을 보니 12줄로 어림했습니다. 먼저 해 볼 일은 무엇일까요?",
      en: "In PostgreSQL, you add 100,000 orders of a new customer at once and look for that customer right away. The query plan estimates 12 rows. What should you try first?",
    },
    choices: [
      { ko: "ANALYZE 로 통계를 새로 만든다", en: "Make new statistics with ANALYZE" },
      { ko: "손님 번호의 색인을 지운다", en: "Drop the index on customer numbers" },
      { ko: "같은 질의를 여러 번 되풀이한다", en: "Repeat the same query several times" },
      { ko: "표를 작은 표 여럿으로 나눈다", en: "Split the table into several small ones" },
    ],
    answer: 0,
    explanation: {
      ko: "어림은 전에 만든 통계에서 나온다. 많이 넣은 직후에는 통계에 새 줄이 없으니, 새로 만들면 어림이 진짜에 가까워진다.",
      en: "The estimate comes from statistics made earlier. Right after a large insert they know nothing of the new rows, and making them anew brings the estimate close to the truth.",
    },
  },
  {
    prompt: {
      ko: "할 일 100만 건 가운데 '대기' 는 1%이고, 늘 대기인 것만 번호의 차례로 꺼냅니다. PostgreSQL 에서 크기가 작으면서 이 일에 알맞은 색인은 어느 것일까요?",
      en: "Out of a million jobs, 1% are waiting, and you always take only the waiting ones, in order of their number. Which index in PostgreSQL is small and suits this work?",
    },
    choices: [
      { ko: "모든 줄을 담은, 상태의 색인", en: "An index on the status, holding every row" },
      { ko: "모든 줄을 담은, 번호의 색인", en: "An index on the number, holding every row" },
      {
        ko: "대기인 줄만 담은, 번호의 색인",
        en: "An index on the number, holding only the waiting rows",
      },
      {
        ko: "완료인 줄만 담은, 번호의 색인",
        en: "An index on the number, holding only the finished rows",
      },
    ],
    answer: 2,
    explanation: {
      ko: "필요한 1만 줄만 담으니 작고, 이미 번호의 차례다. 대기가 아닌 줄을 넣을 때는 이 색인을 건드리지 않아도 된다.",
      en: "It holds only the 10,000 rows you need, so it is small, and it is already in order of the number. Adding a row that is not waiting does not touch it.",
    },
  },
];
