// "트랜잭션: 모두 하거나 하나도 안 하거나" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-004)
import type { QuizQuestion } from "@/lib/quiz";

export const TRANSACTION_ALL_OR_NOTHING_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 에서 BEGIN 없이 X 에서 40 을 빼는 UPDATE 를 보냈고 성공했습니다. Y 에 40 을 더하는 UPDATE 를 보내기 전에 접속이 끊기면 어떻게 될까요?",
      en: "In PostgreSQL, without BEGIN, an UPDATE that takes 40 from X was sent and succeeded. The connection breaks before the UPDATE that adds 40 to Y is sent. What happens?",
    },
    choices: [
      { ko: "X 도 원래대로 돌아간다", en: "X goes back to what it was" },
      {
        ko: "접속하면 데이터베이스가 둘째 문장을 마저 실행한다",
        en: "On the next connection, the database runs the second statement",
      },
      { ko: "X 만 40 이 줄어든 채로 남는다", en: "Only X stays 40 lower" },
      { ko: "둘 다 확정되지 않은 채로 기다린다", en: "Both stay uncommitted and wait" },
    ],
    answer: 2,
    explanation: {
      ko: "묶지 않은 문장은 하나하나가 트랜잭션이라 성공한 순간 확정된다. 데이터베이스는 둘째 문장이 더 올 것이라는 사실을 모른다.",
      en: "Outside a group, each statement is a transaction of its own and is committed the moment it succeeds. The database does not know that a second statement was meant to follow.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 BEGIN 뒤에 X 를 50 에서 10 으로 고쳤고 아직 COMMIT 하지 않았습니다. 이때 X 를 읽으면 무엇이 나올까요?",
      en: "In PostgreSQL, after BEGIN, X was changed from 50 to 10, with no COMMIT yet. What do we get when reading X now?",
    },
    choices: [
      {
        ko: "고친 접속에서는 10, 다른 접속에서는 50",
        en: "10 in the connection that changed it, 50 in any other",
      },
      { ko: "어느 접속에서나 10", en: "10 in every connection" },
      { ko: "어느 접속에서나 50", en: "50 in every connection" },
      {
        ko: "고친 접속에서는 50, 다른 접속에서는 10",
        en: "50 in the connection that changed it, 10 in any other",
      },
    ],
    answer: 0,
    explanation: {
      ko: "제가 고친 것은 확정 전이라도 제 눈에 보인다. 다른 접속에는 확정된 값만 보이므로 COMMIT 할 때까지 50 이다.",
      en: "A transaction sees its own changes even before the commit. Other connections only see committed values, so they get 50 until the COMMIT.",
    },
  },
  {
    prompt: {
      ko: "MySQL 에서 BEGIN 뒤의 첫 UPDATE 는 성공했고, 둘째는 잔액이 0 이상이어야 한다는 규칙을 어겨 오류로 끝났습니다. 프로그램이 오류를 무시하고 COMMIT 을 보내면 어떻게 될까요?",
      en: "In MySQL, the first UPDATE after BEGIN succeeded, and the second ended in an error because a balance may not go below 0. The program ignores the error and sends COMMIT. What happens?",
    },
    choices: [
      { ko: "둘 다 없던 일이 된다", en: "Both are undone" },
      { ko: "COMMIT 이 오류로 끝난다", en: "The COMMIT ends in an error" },
      { ko: "둘 다 확정되어 규칙이 깨진다", en: "Both are committed, and the rule is broken" },
      {
        ko: "첫 UPDATE 의 변경만 확정된다",
        en: "Only the change of the first UPDATE is committed",
      },
    ],
    answer: 3,
    explanation: {
      ko: "이런 오류가 나면 MySQL 은 실패한 문장 하나만 되돌리고 트랜잭션을 이어 간다. 그래서 반쪽이 확정될 수 있고, 오류가 나면 프로그램이 ROLLBACK 을 보내야 한다. PostgreSQL 이라면 뒤의 문장을 모두 거절하고 COMMIT 에도 되돌린다.",
      en: "After an error like this, MySQL undoes only the statement that failed and carries on with the transaction. Half of the work can then be committed, so the program has to send ROLLBACK after an error. PostgreSQL would refuse every later statement and roll back even at the COMMIT.",
    },
  },
  {
    prompt: {
      ko: "트랜잭션 도중에 한 일 가운데 ROLLBACK 을 보내도 되돌아오지 않는 것은 무엇일까요?",
      en: "Which of these, done during a transaction, is not undone by ROLLBACK?",
    },
    choices: [
      { ko: "INSERT 로 넣은 줄", en: "Rows added by INSERT" },
      { ko: "손님에게 보낸 메일", en: "An email sent to the customer" },
      { ko: "DELETE 로 지운 줄", en: "Rows removed by DELETE" },
      { ko: "UPDATE 로 고친 값", en: "Values changed by UPDATE" },
    ],
    answer: 1,
    explanation: {
      ko: "ROLLBACK 은 데이터베이스의 자료를 되돌린다. 바깥으로 나간 일은 되돌리지 못하니, 메일은 확정한 뒤에 보내는 편이 안전하다.",
      en: "ROLLBACK undoes changes to the data in the database. It cannot take back what has already gone out, so it is safer to send the email after the commit.",
    },
  },
];
