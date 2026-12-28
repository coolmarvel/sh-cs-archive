// "REPEATABLE READ: 처음 찍은 스냅숏을 끝까지" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-004)
import type { QuizQuestion } from "@/lib/quiz";

export const REPEATABLE_READ_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 의 REPEATABLE READ 입니다. T1 이 BEGIN 만 보내 두었고, 그 뒤에 T2 가 A 를 100 에서 111 로 고쳐 확정했습니다. 이제 T1 이 처음으로 A 를 읽으면 무엇이 나올까요?",
      en: "This is REPEATABLE READ in PostgreSQL. T1 has only sent BEGIN, and after that T2 changed A from 100 to 111 and committed. Now T1 reads A for the first time. What does it get?",
    },
    choices: [
      { ko: "100", en: "100" },
      { ko: "오류", en: "An error" },
      { ko: "아무 줄도 나오지 않는다", en: "No row at all" },
      { ko: "111", en: "111" },
    ],
    answer: 3,
    explanation: {
      ko: "스냅숏은 BEGIN 이 아니라 그 뒤의 첫 문장에서 찍힌다. 첫 SELECT 가 돌 때 A 는 이미 111 로 확정되어 있었다.",
      en: "The snapshot is taken not at BEGIN but by the first statement after it. By the time of the first SELECT, A had already been committed as 111.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 REPEATABLE READ 로 도는 T1 이 A 를 읽어 100 을 받았습니다. 그 뒤 T2 가 A 를 150 으로 고쳐 확정했습니다. T1 이 같은 트랜잭션에서 A 를 다시 읽으면 무엇이 나올까요?",
      en: "T1, at REPEATABLE READ in PostgreSQL, has read A and got 100. Then T2 changes A to 150 and commits. What does T1 get when it reads A again in the same transaction?",
    },
    choices: [
      { ko: "100", en: "100" },
      { ko: "150", en: "150" },
      { ko: "T2 가 끝나기를 기다린다", en: "It waits for T2 to finish" },
      { ko: "읽기가 오류로 끝난다", en: "The read ends in an error" },
    ],
    answer: 0,
    explanation: {
      ko: "뒤의 문장도 처음 찍은 스냅숏에서 읽는다. 150 을 보려면 트랜잭션을 끝내고 새로 열어야 한다.",
      en: "Later statements read from the first snapshot too. To see 150, T1 has to end the transaction and open a new one.",
    },
  },
  {
    prompt: {
      ko: "SELECT 여섯 개로 만드는 보고서가 있습니다. 도중에 주문이 들어와도 여섯 답이 서로 맞게 하려면 PostgreSQL 에서 어떻게 하는 것이 좋을까요?",
      en: "A report is built from six SELECTs. In PostgreSQL, how do you make the six answers fit together even if orders come in along the way?",
    },
    choices: [
      { ko: "SELECT 마다 COMMIT 을 보낸다", en: "Send COMMIT after every SELECT" },
      {
        ko: "READ COMMITTED 트랜잭션 하나로 묶는다",
        en: "Put them in one READ COMMITTED transaction",
      },
      {
        ko: "REPEATABLE READ 트랜잭션 하나로 묶는다",
        en: "Put them in one REPEATABLE READ transaction",
      },
      {
        ko: "SELECT 를 두 번씩 돌려 나중 것을 쓴다",
        en: "Run each SELECT twice and use the later one",
      },
    ],
    answer: 2,
    explanation: {
      ko: "REPEATABLE READ 는 여섯 문장이 스냅숏 하나를 함께 쓴다. READ COMMITTED 로 묶으면 문장마다 새로 찍으므로 묶지 않은 것과 다르지 않다.",
      en: "At REPEATABLE READ, all six statements share one snapshot. Grouping them at READ COMMITTED does not help, because each statement takes a new one.",
    },
  },
  {
    prompt: {
      ko: "MySQL 의 REPEATABLE READ 로 도는 T1 이 A 를 100 으로 읽었고, 그 뒤 T2 가 150 으로 고쳐 확정했습니다. T1 이 SELECT 끝에 FOR SHARE 를 붙여 A 를 읽으면 무엇이 나올까요?",
      en: "T1, at REPEATABLE READ in MySQL, has read 100 for A, and then T2 changed it to 150 and committed. What does T1 get if it reads A with FOR SHARE at the end of the SELECT?",
    },
    choices: [
      { ko: "100", en: "100" },
      { ko: "150", en: "150" },
      { ko: "두 줄, 100 과 150", en: "Two rows, 100 and 150" },
      { ko: "아무 줄도 나오지 않는다", en: "No row at all" },
    ],
    answer: 1,
    explanation: {
      ko: "MySQL 에서 줄을 잠그며 읽으면 스냅숏이 아니라 지금 확정된 값을 읽는다. 보통 SELECT 로 다시 읽으면 스냅숏의 100 이 나온다.",
      en: "In MySQL, a read that locks the row gets the value committed right now, not the one in the snapshot. A plain SELECT afterwards returns the 100 from the snapshot again.",
    },
  },
];
