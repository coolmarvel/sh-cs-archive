// "누가 막고 있나" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-006)
import type { QuizQuestion } from "@/lib/quiz";

export const WHO_IS_BLOCKING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 에서 접속 넷의 상태입니다. 31 은 막는 쪽이 없고 idle in transaction 입니다. 42 는 31 이, 53 은 42 가 막고 있습니다. 64 는 막는 쪽이 없고 idle 입니다. 뿌리는 어느 쪽일까요?",
      en: "These are four connections in PostgreSQL. 31 has no blocker and is idle in transaction. 42 is blocked by 31, and 53 is blocked by 42. 64 has no blocker and is idle. Which one is the root?",
    },
    choices: [
      { ko: "42", en: "42" },
      { ko: "31", en: "31" },
      { ko: "53", en: "53" },
      { ko: "64", en: "64" },
    ],
    answer: 1,
    explanation: {
      ko: "53 에서 42, 42 에서 31 로 따라가면 31 은 아무도 기다리지 않는다. 64 는 트랜잭션 없이 쉬는 접속이라 상관이 없다.",
      en: "Follow it from 53 to 42 and from 42 to 31, and 31 waits for nobody. 64 rests without a transaction and has nothing to do with it.",
    },
  },
  {
    prompt: {
      ko: "뿌리인 접속의 상태가 idle in transaction 입니다. pg_cancel_backend 를 불렀는데 달라지지 않습니다. 까닭은 무엇일까요?",
      en: "The connection at the root is idle in transaction. You call pg_cancel_backend, and nothing changes. Why?",
    },
    choices: [
      {
        ko: "취소가 끝나려면 deadlock_timeout 만큼 걸리기 때문",
        en: "Canceling takes as long as deadlock_timeout",
      },
      {
        ko: "먼저 기다리는 쪽을 모두 취소해야 하기 때문",
        en: "All the waiting ones have to be canceled first",
      },
      {
        ko: "이미 확정된 트랜잭션이기 때문",
        en: "The transaction has already been committed",
      },
      {
        ko: "돌고 있는 문장이 없어 취소할 것이 없기 때문",
        en: "No statement is running, so there is nothing to cancel",
      },
    ],
    answer: 3,
    explanation: {
      ko: "이 함수는 돌고 있는 문장만 취소한다. 쉬는 트랜잭션이 붙든 줄은 접속을 끊어 되돌려야 풀린다.",
      en: "This function only cancels a running statement. The rows held by a resting transaction are freed when its connection is cut and it is rolled back.",
    },
  },
  {
    prompt: {
      ko: "pg_stat_activity 에서 뿌리의 query 열에 SELECT 1 이 보입니다. 상태는 idle in transaction 입니다. 무엇을 알 수 있을까요?",
      en: "In pg_stat_activity, the query column of the root shows SELECT 1, and its state is idle in transaction. What does this tell you?",
    },
    choices: [
      {
        ko: "마지막으로 끝난 문장이 SELECT 1 이다. 줄은 그 앞의 다른 문장이 붙들었을 수 있다",
        en: "The last statement to finish was SELECT 1. An earlier statement may have taken the row",
      },
      {
        ko: "SELECT 1 이 아직 돌고 있다",
        en: "SELECT 1 is still running",
      },
      {
        ko: "SELECT 1 이 줄을 붙들고 있다",
        en: "SELECT 1 is holding the row",
      },
      {
        ko: "이 접속은 읽기만 했으니 뿌리일 수 없다",
        en: "This connection has only read, so it cannot be the root",
      },
    ],
    answer: 0,
    explanation: {
      ko: "쉬는 접속의 query 는 마지막 문장이다. 트랜잭션 앞쪽에서 고친 줄은 그대로 붙들려 있다.",
      en: "For a resting connection, query is its last statement. Rows changed earlier in the transaction are still held.",
    },
  },
  {
    prompt: {
      ko: "T5 는 T4 가 붙든 줄을, T4 는 T3 이 붙든 줄을 기다립니다. T3 은 고쳐 놓고 확정하지 않은 채 쉬는 중입니다. T4 의 접속만 끊으면 어떻게 될까요?",
      en: "T5 waits for a row that T4 holds, and T4 waits for a row that T3 holds. T3 has made its change and rests without committing. What happens if you cut only T4's connection?",
    },
    choices: [
      {
        ko: "아무 일도 일어나지 않는다",
        en: "Nothing at all",
      },
      {
        ko: "T3 이 되돌려지고 모두 풀린다",
        en: "T3 is rolled back and everyone is free",
      },
      {
        ko: "T5 는 풀리지만, T3 이 붙든 줄을 고치려는 다음 쪽이 다시 멈춘다",
        en: "T5 is free, but the next one to want the row that T3 holds gets stuck again",
      },
      {
        ko: "T5 가 T4 의 일을 이어서 마친다",
        en: "T5 takes over T4's work and finishes it",
      },
    ],
    answer: 2,
    explanation: {
      ko: "T4 가 붙든 것만 풀린다. 뿌리인 T3 은 그대로라 그 줄을 기다리는 쪽이 다시 생기고, T4 는 하던 일을 잃는다.",
      en: "Only what T4 held is released. T3, the root, is still there, so a line forms at its row again, and T4 has lost its work.",
    },
  },
];
