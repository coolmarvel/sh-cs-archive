// "줄 잠금" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-006)
import type { QuizQuestion } from "@/lib/quiz";

export const ROW_LOCKS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 에서 T1 이 BEGIN 뒤에 A 줄을 고쳤습니다. UPDATE 는 끝났고, 프로그램은 이어서 10초 걸리는 계산을 한 뒤 COMMIT 을 보냅니다. A 를 고치려는 T2 는 언제 A 를 붙들까요?",
      en: "In PostgreSQL, T1 has changed row A after BEGIN. The UPDATE is done, and the program goes on with a calculation that takes 10 seconds before it sends COMMIT. When does T2, which wants to change A, get hold of it?",
    },
    choices: [
      {
        ko: "T1 의 UPDATE 문장이 끝난 바로 뒤",
        en: "Right after T1's UPDATE statement has ended",
      },
      {
        ko: "T1 이 계산을 시작하면",
        en: "When T1 starts the calculation",
      },
      { ko: "T1 의 COMMIT 이 끝나면", en: "When T1's COMMIT is done" },
      {
        ko: "기다리지 않고 바로",
        en: "At once, without waiting",
      },
    ],
    answer: 2,
    explanation: {
      ko: "붙든 줄은 문장이 아니라 트랜잭션이 끝날 때 놓는다. T2 는 T1 의 계산이 끝날 때까지 10초쯤 기다린다. 그런 계산은 트랜잭션 밖에서 한다.",
      en: "A row is let go when the transaction ends, not when the statement ends. T2 waits for about 10 seconds, until T1's calculation is over. Do such work outside the transaction.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 기본 수준입니다. A 의 잔액은 100 입니다. T1 이 A 에서 30 을 빼고 아직 확정하지 않았습니다. 이때 T2 가 보통의 SELECT 로 A 를 읽으면 어떻게 될까요?",
      en: "This is PostgreSQL at its default level. The balance of A is 100. T1 has taken 30 from A and has not committed. What happens when T2 now reads A with a plain SELECT?",
    },
    choices: [
      { ko: "기다리지 않고 100 을 본다", en: "It does not wait, and sees 100" },
      { ko: "기다리지 않고 70 을 본다", en: "It does not wait, and sees 70" },
      {
        ko: "T1 이 끝날 때까지 기다렸다가 70 을 본다",
        en: "It waits until T1 ends and then sees 70",
      },
      { ko: "오류를 받는다", en: "It gets an error" },
    ],
    answer: 0,
    explanation: {
      ko: "보통의 읽기는 줄을 붙들지 않아 기다리지 않는다. 보이는 것은 확정된 값이라 아직 100 이다.",
      en: "A plain read holds nothing, so it does not wait. It sees the committed value, which is still 100.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 기본 수준에서 A 의 잔액은 100 입니다. T1 이 A 에 20 을 더하고 확정하지 않은 동안, T2 가 잔액에 5 를 더하는 UPDATE 를 보내 기다립니다. T1 이 ROLLBACK 하고 T2 가 COMMIT 하면 A 는 얼마일까요?",
      en: "At PostgreSQL's default level, the balance of A is 100. T1 has added 20 to A without committing, and T2 sends an UPDATE that adds 5 to the balance and waits. T1 then rolls back, and T2 commits. What is A?",
    },
    choices: [
      { ko: "100", en: "100" },
      { ko: "105", en: "105" },
      { ko: "120", en: "120" },
      { ko: "125", en: "125" },
    ],
    answer: 1,
    explanation: {
      ko: "T1 이 쓴 120 은 버려진다. 기다리던 T2 는 원래의 100 에 5 를 더해 105 를 확정한다.",
      en: "The 120 that T1 wrote is thrown away. T2, which was waiting, adds 5 to the original 100 and commits 105.",
    },
  },
  {
    prompt: {
      ko: "주문 하나를 처리하는 트랜잭션이 '오늘의 합계' 줄을 고치고, 주문 줄을 넣고, 재고를 고칩니다. 모든 주문이 같은 합계 줄을 고칩니다. 하는 일은 그대로 두고 서로 기다리는 시간을 줄이려면 어떻게 할까요?",
      en: "A transaction that handles one order updates the row with today's total, adds the order, and updates the stock. Every order updates the same total row. How do you cut the time they spend waiting for each other, without changing what is done?",
    },
    choices: [
      {
        ko: "합계 줄을 가장 먼저 고친다",
        en: "Update the total row first",
      },
      {
        ko: "주문 열 건을 트랜잭션 하나로 묶는다",
        en: "Put ten orders into one transaction",
      },
      {
        ko: "합계 줄을 SELECT 로 한 번 더 읽는다",
        en: "Read the total row once more with SELECT",
      },
      {
        ko: "합계 줄을 가장 나중에 고친다",
        en: "Update the total row last",
      },
    ],
    answer: 3,
    explanation: {
      ko: "붙드는 시간은 고친 때부터 트랜잭션이 끝날 때까지다. 몰리는 줄을 마지막에 고치면 그 줄을 가장 짧게 붙든다. 먼저 고치거나 크게 묶으면 오히려 오래 붙든다.",
      en: "A row is held from the moment it is changed until the transaction ends. Changing the contested row last means holding it for the shortest time. Changing it first, or making the transaction bigger, holds it longer.",
    },
  },
];
