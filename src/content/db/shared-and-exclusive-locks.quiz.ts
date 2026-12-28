// "함께 쥐는 잠금과 혼자 쥐는 잠금" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-006)
import type { QuizQuestion } from "@/lib/quiz";

export const SHARED_AND_EXCLUSIVE_LOCKS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "T1 과 T2 가 상품 5번을 FOR SHARE 로 붙들고 있고, T3 이 그 가격을 고치려고 기다립니다. 새로 오는 쪽은 없습니다. T3 은 언제 고칠 수 있을까요?",
      en: "T1 and T2 are holding product 5 with FOR SHARE, and T3 is waiting to change its price. Nobody else comes along. When can T3 make the change?",
    },
    choices: [
      { ko: "T1 과 T2 가 모두 끝나면", en: "When both T1 and T2 have ended" },
      { ko: "둘 가운데 먼저 끝나는 쪽이 끝나면", en: "As soon as either of the two ends" },
      {
        ko: "두 SELECT 문장이 끝나면 바로",
        en: "As soon as the two SELECT statements are done",
      },
      { ko: "기다리지 않고 바로", en: "At once, without waiting" },
    ],
    answer: 0,
    explanation: {
      ko: "고치려면 혼자 쥐어야 한다. 함께 쥔 쪽이 하나라도 남아 있으면 기다린다. 잠금은 문장이 아니라 트랜잭션이 끝날 때 풀린다.",
      en: "To change the row, T3 has to hold it alone, so it waits while even one of them still shares it. Locks are released when a transaction ends, not when a statement ends.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 T1 이 7번 손님의 주문을 넣고 아직 확정하지 않았습니다. 손님 표를 건드리는 다음 문장 가운데 기다리는 것은 무엇일까요?",
      en: "In PostgreSQL, T1 has added an order for customer 7 and has not committed. Which of these statements on the customers table has to wait?",
    },
    choices: [
      { ko: "7번 손님의 점수를 고치는 UPDATE", en: "An UPDATE of customer 7's points" },
      { ko: "8번 손님을 지우는 DELETE", en: "A DELETE of customer 8" },
      { ko: "7번 손님을 읽는 보통의 SELECT", en: "A plain SELECT of customer 7" },
      { ko: "7번 손님을 지우는 DELETE", en: "A DELETE of customer 7" },
    ],
    answer: 3,
    explanation: {
      ko: "외래 키 검사가 7번 손님의 줄을 가장 약한 FOR KEY SHARE 로 붙들고 있다. 지우거나 번호를 바꾸는 일만 막고, 점수를 고치는 일은 막지 않는다.",
      en: "The foreign key check holds customer 7's row with FOR KEY SHARE, the weakest strength. It only keeps out a delete or a change of the number, not an update of the points.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 재고를 읽어 보고, 넉넉하면 그 줄의 재고를 줄이려 합니다. 이런 트랜잭션 여럿이 겹쳐 돕니다. 어떻게 읽는 것이 알맞을까요?",
      en: "In PostgreSQL you want to read the stock of a product and, if there is enough, reduce it in the same row. Many such transactions overlap. How should you read the row?",
    },
    choices: [
      {
        ko: "보통의 SELECT 로 읽는다. 어차피 UPDATE 가 붙든다",
        en: "With a plain SELECT, since the UPDATE will hold it anyway",
      },
      {
        ko: "FOR UPDATE 로 읽는다. 고칠 줄은 처음부터 혼자 쥔다",
        en: "With FOR UPDATE, holding a row you will change alone from the start",
      },
      {
        ko: "FOR SHARE 로 읽는다. 함께 읽을 수 있어 빠르다",
        en: "With FOR SHARE, which is faster because it can be shared",
      },
      {
        ko: "FOR KEY SHARE 로 읽는다. 가장 약해서 부딪치지 않는다",
        en: "With FOR KEY SHARE, the weakest one, which never clashes",
      },
    ],
    answer: 1,
    explanation: {
      ko: "FOR SHARE 로 함께 쥐었다가 둘이 고치려 하면 서로를 기다린다. 보통의 SELECT 나 FOR KEY SHARE 로는 읽고 나서 남이 재고를 고칠 수 있다.",
      en: "If two share the row with FOR SHARE and both go on to change it, they wait for each other. With a plain SELECT or FOR KEY SHARE, someone else can change the stock after you have read it.",
    },
  },
  {
    prompt: {
      ko: "MySQL(InnoDB)에서 '주문을 넣고, 그 손님의 점수를 올리는' 트랜잭션 둘이 같은 손님으로 겹치자 한쪽이 1213 오류로 끝났습니다. 까닭은 무엇일까요?",
      en: "In MySQL (InnoDB), two overlapping transactions each add an order and then raise the points of the same customer. One of them ends with error 1213. Why?",
    },
    choices: [
      {
        ko: "같은 손님의 주문은 한 번에 하나만 넣을 수 있기 때문",
        en: "Only one order per customer can be added at a time",
      },
      {
        ko: "확정하지 않은 주문을 서로 읽었기 때문",
        en: "They read each other's uncommitted orders",
      },
      {
        ko: "주문을 넣으며 손님 줄을 함께 쥔 채, 둘 다 혼자 쥐려 했기 때문",
        en: "Both shared the customer's row through the insert, and then both wanted it alone",
      },
      {
        ko: "점수를 올리면 손님 번호가 바뀌기 때문",
        en: "Raising the points changes the customer number",
      },
    ],
    answer: 2,
    explanation: {
      ko: "외래 키 때문에 주문을 넣을 때 손님 줄에 공유 잠금이 걸린다. 둘이 함께 쥔 채 점수를 고치려 하니 서로를 기다린다. 점수를 먼저 고치면 처음부터 한 줄로 선다.",
      en: "Because of the foreign key, adding an order puts a shared lock on the customer's row. Both share it, both want to change it, and each waits for the other. If the points are updated first, they line up from the start.",
    },
  },
];
