// "표 잠금" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-006)
import type { QuizQuestion } from "@/lib/quiz";

export const TABLE_LOCKS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 에서 T1 이 손님 표를 SELECT 로 읽은 뒤 트랜잭션을 닫지 않고 쉽니다. T2 가 같은 표에 열을 더하는 ALTER TABLE 을 보내 기다립니다. 이때 T3 이 이 표를 보통의 SELECT 로 읽으면 어떻게 될까요?",
      en: "In PostgreSQL, T1 has read the customers table with SELECT and rests without closing its transaction. T2 sends an ALTER TABLE that adds a column to the same table, and waits. What happens when T3 now reads the table with a plain SELECT?",
    },
    choices: [
      {
        ko: "읽기끼리는 부딪치지 않으니 바로 읽는다",
        en: "Reads do not clash, so it reads at once",
      },
      {
        ko: "오류를 받는다",
        en: "It gets an error",
      },
      {
        ko: "새 열이 있는 표를 바로 읽는다",
        en: "It reads the table with the new column at once",
      },
      {
        ko: "T2 뒤에 줄을 서서 기다린다",
        en: "It lines up behind T2 and waits",
      },
    ],
    answer: 3,
    explanation: {
      ko: "새 요청은 쥔 쪽뿐 아니라 앞에서 기다리는 쪽과도 견준다. T2 가 원하는 잠금은 읽기와도 부딪치므로 T3 은 그 뒤에 선다.",
      en: "A new request is compared not only with those who hold the lock but also with those waiting ahead. The lock T2 wants clashes even with reads, so T3 lines up behind it.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 CREATE INDEX(CONCURRENTLY 없이)가 도는 동안, 그 표에 할 수 있는 일은 무엇일까요?",
      en: "In PostgreSQL, while CREATE INDEX (without CONCURRENTLY) is running, what can still be done with that table?",
    },
    choices: [
      { ko: "새 줄 넣기", en: "Adding new rows" },
      { ko: "읽기", en: "Reading" },
      { ko: "줄 지우기", en: "Deleting rows" },
      { ko: "열 더하기", en: "Adding a column" },
    ],
    answer: 1,
    explanation: {
      ko: "색인을 만드는 동안 줄이 바뀌면 안 되므로 넣기, 고치기, 지우기가 모두 기다린다. 읽기는 줄을 바꾸지 않아 지나간다.",
      en: "Rows must not change while the index is being built, so inserts, updates and deletes all wait. Reads change nothing and go through.",
    },
  },
  {
    prompt: {
      ko: "바쁜 표에 열 하나를 더해야 합니다. 트랜잭션을 오래 열어 두는 프로그램이 가끔 있습니다. PostgreSQL 에서 이 표를 쓰는 다른 이들이 오래 멈추지 않게 하려면 어떻게 할까요?",
      en: "You need to add a column to a busy table, and now and then some program keeps a transaction open for long. In PostgreSQL, how do you keep everyone else who uses the table from being stuck for long?",
    },
    choices: [
      {
        ko: "lock_timeout 을 짧게 두고 보내고, 실패하면 조금 뒤에 다시 보낸다",
        en: "Send it with a short lock_timeout, and if it fails, send it again a little later",
      },
      {
        ko: "ALTER TABLE 앞에 SELECT 를 한 번 보낸다",
        en: "Send one SELECT before the ALTER TABLE",
      },
      {
        ko: "ALTER TABLE 을 여러 접속에서 한꺼번에 보낸다",
        en: "Send the ALTER TABLE from several connections at once",
      },
      {
        ko: "잠금을 얻을 때까지 그대로 둔다. 기다리는 동안은 남을 막지 않는다",
        en: "Leave it until it gets the lock, since it blocks nobody while it waits",
      },
    ],
    answer: 0,
    explanation: {
      ko: "기다리는 ALTER TABLE 은 뒤에 오는 읽기까지 세운다. 한도를 두면 남이 멈추는 시간도 그만큼으로 묶인다.",
      en: "A waiting ALTER TABLE stops even the reads that come after it. A limit on the wait also limits how long the others are stuck.",
    },
  },
  {
    prompt: {
      ko: "평소에 여러 트랜잭션이 한 표를 읽고 고치는데도 표 잠금 때문에 멈추는 일이 드뭅니다. PostgreSQL 에서 까닭은 무엇일까요?",
      en: "On an ordinary day many transactions read and update the same table, and yet table locks rarely stop anyone. Why is that, in PostgreSQL?",
    },
    choices: [
      {
        ko: "읽기와 고치기는 표 잠금을 얻지 않기 때문",
        en: "Reads and updates take no table lock",
      },
      {
        ko: "표 잠금은 문장이 끝나면 바로 풀리기 때문",
        en: "Table locks are released as soon as the statement ends",
      },
      {
        ko: "읽기와 고치기가 얻는 표 잠금은 서로 부딪치지 않기 때문",
        en: "The table locks that reads and updates take do not clash with each other",
      },
      {
        ko: "뒤에 온 요청이 앞의 요청을 앞지르기 때문",
        en: "Later requests go past earlier ones",
      },
    ],
    answer: 2,
    explanation: {
      ko: "둘 다 표 잠금을 얻고 트랜잭션이 끝날 때까지 쥔다. 다만 약한 잠금이라 함께 쥘 수 있다. 같은 줄을 고칠 때의 부딪침은 줄 잠금이 맡는다.",
      en: "Both take a table lock and keep it until the transaction ends. The locks are weak, though, and can be held together. When two update the same row, it is the row lock that makes them wait.",
    },
  },
];
