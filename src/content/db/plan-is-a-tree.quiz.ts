// "실행 계획은 나무다" 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const PLAN_IS_A_TREE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "실행 계획에 `Sort` 가 있고, 그보다 한 단계 더 들여 쓴 `Seq Scan` 이 그 아래에 적혀 있다. 줄은 어느 쪽으로 가나?",
      en: "A plan shows `Sort`, and under it a `Seq Scan` indented one level further. Which way do the rows go?",
    },
    choices: [
      { ko: "`Sort` 에서 `Seq Scan` 으로 간다", en: "From `Sort` to `Seq Scan`" },
      { ko: "`Seq Scan` 에서 `Sort` 로 간다", en: "From `Seq Scan` to `Sort`" },
      {
        ko: "둘 다 결과로 바로 나가고, 서로 주고받지 않는다",
        en: "Both send rows straight to the result and exchange nothing",
      },
      {
        ko: "먼저 적힌 `Sort` 가 끝난 뒤, `Seq Scan` 이 표를 새로 읽는다",
        en: "`Sort`, written first, finishes, and then `Seq Scan` starts reading the table",
      },
    ],
    answer: 1,
    explanation: {
      ko: "더 들여 쓴 마디가 아래입니다. 줄은 아래에서 위로 올라가니, 표를 읽은 `Seq Scan` 이 `Sort` 에 건넵니다. 적힌 차례가 일이 끝나는 차례는 아닙니다.",
      en: "The node indented further is the one below. Rows climb up, so `Seq Scan` reads the table and hands rows to `Sort`. The order on the page is not the order in which the jobs finish.",
    },
  },
  {
    prompt: {
      ko: "100만 줄짜리 표를 `Seq Scan` 으로 읽고, 그 바로 위에 `LIMIT 2` 가 있다. 조건에 맞는 줄은 넷째와 여섯째에 처음 나온다. 스캔은 몇 줄을 읽나?",
      en: "A `Seq Scan` reads a table of 1,000,000 rows, with a `LIMIT 2` right above it. The first rows to match are the fourth and the sixth. How many rows does the scan read?",
    },
    choices: [
      { ko: "2줄", en: "2" },
      { ko: "4줄", en: "4" },
      { ko: "6줄", en: "6" },
      { ko: "100만 줄", en: "1,000,000" },
    ],
    answer: 2,
    explanation: {
      ko: "맞는 두 줄을 얻으려면 여섯째까지 읽어야 합니다. 두 줄이 차면 `Limit` 이 더 달라고 하지 않으니 스캔도 거기서 끝납니다.",
      en: "To get two matching rows it must read up to the sixth. With two in hand, `Limit` asks for no more, so the scan ends there.",
    },
  },
  {
    prompt: {
      ko: "색인이 하나도 없는 표에서 금액이 가장 큰 한 줄만 `ORDER BY amount DESC LIMIT 1` 로 물었다. 표를 얼마나 읽나?",
      en: "A table has no index at all. We ask for the single largest amount with `ORDER BY amount DESC LIMIT 1`. How much of the table is read?",
    },
    choices: [
      { ko: "끝까지 모두 읽는다", en: "All of it, to the end" },
      { ko: "한 줄만 읽는다", en: "Just one row" },
      { ko: "큰 값을 하나 만날 때까지 읽는다", en: "Until it meets one large value" },
      { ko: "절반쯤 읽는다", en: "About half of it" },
    ],
    answer: 0,
    explanation: {
      ko: "뒤에 더 큰 값이 있을지 모르니 마지막 줄까지 받아야 가장 큰 것을 압니다. 한 줄만 달라고 해도 정렬의 아래는 끝까지 갑니다.",
      en: "A larger value may still be coming, so the largest is known only after the last row. Even when one row is asked for, everything below the sort runs to the end.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 트랜잭션으로 감싸지 않고 `EXPLAIN ANALYZE DELETE FROM orders WHERE id = 1` 을 돌렸다. 1번 주문은 어떻게 되나?",
      en: "In PostgreSQL, we run `EXPLAIN ANALYZE DELETE FROM orders WHERE id = 1` without wrapping it in a transaction. What happens to order 1?",
    },
    choices: [
      {
        ko: "계획만 보여 주니 그대로 있다",
        en: "It stays, because only the plan is shown",
      },
      {
        ko: "지웠다가 재고 나면 저절로 되돌린다",
        en: "It is deleted, then brought back once the measuring is over",
      },
      {
        ko: "바꾸는 문장에는 붙일 수 없어 오류가 난다",
        en: "It stays, because this is an error for statements that change data",
      },
      { ko: "정말로 지워진다", en: "It is really deleted" },
    ],
    answer: 3,
    explanation: {
      ko: "`ANALYZE` 를 붙이면 문장을 정말로 돌립니다. 재기만 하려면 `BEGIN` 으로 시작해 `ROLLBACK` 으로 되돌립니다.",
      en: "With `ANALYZE` the statement really runs. To measure it only, start with `BEGIN` and undo it with `ROLLBACK`.",
    },
  },
];
