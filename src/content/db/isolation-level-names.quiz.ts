// "격리 수준의 이름: 표준의 표와 실제 동작" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-004)
import type { QuizQuestion } from "@/lib/quiz";

export const ISOLATION_LEVEL_NAMES_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "SQL 표준의 표에는 REPEATABLE READ 에서 팬텀이 나올 수 있다고 적혀 있습니다. 그런데 PostgreSQL 의 REPEATABLE READ 에서는 나오지 않습니다. 표준을 어긴 것일까요?",
      en: "The table in the SQL standard says that phantoms may appear at REPEATABLE READ. In PostgreSQL they do not appear at that level. Does this break the standard?",
    },
    choices: [
      {
        ko: "어겼다. 표에 적힌 현상은 꼭 나와야 한다",
        en: "Yes. A problem listed in the table has to appear",
      },
      {
        ko: "어겼다. 그 수준은 SERIALIZABLE 이라고 불러야 한다",
        en: "Yes. That level would have to be called SERIALIZABLE",
      },
      {
        ko: "아니다. PostgreSQL 은 이 수준에서 줄을 하나씩만 읽기 때문이다",
        en: "No, because PostgreSQL reads only one row at a time at this level",
      },
      {
        ko: "아니다. 표는 적어도 막을 것만 정하므로 더 막아도 된다",
        en: "No. The table only says what has to be stopped at least, and stopping more is fine",
      },
    ],
    answer: 3,
    explanation: {
      ko: "'나올 수 있다' 는 나와도 된다는 뜻이지 꼭 나와야 한다는 뜻이 아니다. 팬텀을 막아도 쓰기 스큐는 남으므로 SERIALIZABLE 도 아니다.",
      en: "'May appear' means that it is allowed, not that it is required. Even without phantoms, write skew remains, so it is not SERIALIZABLE either.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 REPEATABLE READ 에서 돌던 프로그램을 MySQL 의 REPEATABLE READ 로 옮겼습니다. 잔액을 보통 SELECT 로 읽고, 셈한 값을 UPDATE 로 씁니다. 두 입금이 겹치면 무엇이 달라질까요?",
      en: "A program that ran at REPEATABLE READ in PostgreSQL moves to REPEATABLE READ in MySQL. It reads a balance with a plain SELECT and writes its own sum with an UPDATE. What changes when two deposits overlap?",
    },
    choices: [
      {
        ko: "달라지지 않는다. 수준의 이름이 같다",
        en: "Nothing. The level has the same name",
      },
      {
        ko: "한쪽이 오류로 끝나던 것이, 이제는 오류 없이 한쪽 입금이 사라진다",
        en: "One of them used to end in an error. Now one deposit is lost without any error",
      },
      {
        ko: "한쪽 입금이 사라지던 것이, 이제는 오류로 끝난다",
        en: "One deposit used to be lost. Now one of them ends in an error",
      },
      {
        ko: "두 입금이 모두 들어가던 것이, 이제는 둘 다 실패한다",
        en: "Both used to go in. Now both of them fail",
      },
    ],
    answer: 1,
    explanation: {
      ko: "PostgreSQL 은 스냅숏 뒤에 바뀐 줄을 고치려 하면 40001 로 막지만, MySQL 의 쓰기는 지금 확정된 줄에 그대로 한다.",
      en: "PostgreSQL refuses with 40001 when a row has changed since the snapshot, while a write in MySQL simply goes to the row as it is committed now.",
    },
  },
  {
    prompt: {
      ko: "어떤 수준이 더티 읽기, 반복 불가능한 읽기, 팬텀을 모두 막습니다. 이것만으로 하나씩 돌린 것과 같은 결과라고 할 수 없는 까닭은 무엇일까요?",
      en: "A level stops dirty reads, nonrepeatable reads and phantoms. Why is that alone not enough to say that the result is the same as running one at a time?",
    },
    choices: [
      {
        ko: "쓰기 스큐처럼 이 셋에 들지 않는 어긋남이 남을 수 있어서",
        en: "Other problems, such as write skew, may remain",
      },
      {
        ko: "셋을 막으면 트랜잭션이 언제나 실패해서",
        en: "If all three are stopped, transactions always fail",
      },
      {
        ko: "표준에는 그런 수준의 이름이 없어서",
        en: "The standard has no name for such a level",
      },
      {
        ko: "더티 쓰기를 허용해야만 셋을 막을 수 있어서",
        en: "All three can only be stopped by allowing dirty writes",
      },
    ],
    answer: 0,
    explanation: {
      ko: "PostgreSQL 의 REPEATABLE READ 가 바로 이렇다. 셋을 모두 막지만 당직이 0명이 되는 끝이 나올 수 있다.",
      en: "REPEATABLE READ in PostgreSQL is exactly this case. It stops all three, and yet it can end with nobody on call.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 BEGIN 을 보내고 SELECT 를 하나 돌렸습니다. 이제 이 트랜잭션을 SERIALIZABLE 로 바꾸려면 어떻게 해야 할까요?",
      en: "In PostgreSQL, you have sent BEGIN and run one SELECT. Now you want this transaction to be SERIALIZABLE. What do you have to do?",
    },
    choices: [
      {
        ko: "SET TRANSACTION ISOLATION LEVEL SERIALIZABLE 을 보내면 지금부터 바뀐다",
        en: "Send SET TRANSACTION ISOLATION LEVEL SERIALIZABLE, and it changes from now on",
      },
      {
        ko: "SELECT 를 한 번 더 보내면 저절로 올라간다",
        en: "Send one more SELECT, and it moves up by itself",
      },
      {
        ko: "이 트랜잭션을 끝내고, 새 트랜잭션을 열 때 수준을 적는다",
        en: "End this transaction, and name the level when opening a new one",
      },
      {
        ko: "BEGIN 을 한 번 더 보내면서 수준을 적는다",
        en: "Send BEGIN once more, this time with the level",
      },
    ],
    answer: 2,
    explanation: {
      ko: "첫 질의를 보낸 뒤에는 수준을 바꿀 수 없고 오류가 난다. 이미 읽은 답이 다른 수준에서 나온 것이기 때문에 처음부터 새로 여는 것이 맞다.",
      en: "After the first query, the level can no longer be changed, and trying ends in an error. The answer you already have came from another level, so it is right to start afresh.",
    },
  },
];
