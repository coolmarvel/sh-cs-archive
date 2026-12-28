// "SERIALIZABLE: 하나씩 돌린 것과 같은 결과" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-004)
import type { QuizQuestion } from "@/lib/quiz";

export const SERIALIZABLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "X 는 1, Y 는 2 입니다. PostgreSQL 에서 T1 은 Y 를 읽어 X 에 그대로 쓰고, T2 는 X 를 읽어 Y 에 그대로 씁니다. 둘 다 SERIALIZABLE 이고 둘 다 확정되었다면, 나올 수 없는 끝은 무엇일까요?",
      en: "X is 1 and Y is 2. In PostgreSQL, T1 reads Y and writes it to X, and T2 reads X and writes it to Y. Both run at SERIALIZABLE and both have committed. Which ending is impossible?",
    },
    choices: [
      { ko: "X 2, Y 2", en: "X 2, Y 2" },
      { ko: "X 2, Y 1", en: "X 2, Y 1" },
      { ko: "X 1, Y 1", en: "X 1, Y 1" },
      { ko: "셋 다 나올 수 있다", en: "All three are possible" },
    ],
    answer: 1,
    explanation: {
      ko: "T1 이 먼저면 둘 다 2, T2 가 먼저면 둘 다 1 이다. 값이 맞바뀐 끝은 어느 차례로도 나오지 않는다. REPEATABLE READ 에서 둘이 겹치면 이렇게 끝난다.",
      en: "With T1 first both are 2, and with T2 first both are 1. No order swaps the two values. When the two overlap at REPEATABLE READ, that is how it ends.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 SERIALIZABLE 은 어떤 줄을 읽은 트랜잭션이 있을 때, 남이 그 줄을 고치려 하면 어떻게 할까요?",
      en: "At SERIALIZABLE in PostgreSQL, a transaction has read a row, and another one wants to change it. What happens?",
    },
    choices: [
      {
        ko: "읽은 쪽이 끝날 때까지 기다리게 한다",
        en: "The writer has to wait until the reader is finished",
      },
      {
        ko: "읽은 쪽을 곧바로 실패시킨다",
        en: "The reader fails at once",
      },
      {
        ko: "고치는 쪽을 곧바로 실패시킨다",
        en: "The writer fails at once",
      },
      {
        ko: "고치게 두고, 하나씩 돌린 차례가 있을 수 있는지 따진다",
        en: "The change goes ahead, and the database checks whether a one-at-a-time order is still possible",
      },
    ],
    answer: 3,
    explanation: {
      ko: "읽은 것을 적어 두기만 하고, 읽었다는 까닭으로 남을 기다리게 하지 않는다. 앞뒤가 맞는 차례가 없을 수 있을 때에야 한쪽을 실패시킨다. 기다리게 하는 것은 MySQL 의 방법이다.",
      en: "It only notes what was read, and makes nobody wait because of a read. One side fails only when there may be no order that fits. Making the writer wait is how MySQL does it.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 당직 예의 T1 은 SERIALIZABLE, 겹쳐 도는 T2 는 REPEATABLE READ 로 돌립니다. 둘 다 2명을 세고 저마다 제 줄을 고친 뒤 COMMIT 을 보내면 어떻게 될까요?",
      en: "In the on-call example in PostgreSQL, T1 runs at SERIALIZABLE and the overlapping T2 at REPEATABLE READ. Both count 2, each changes its own row, and both send COMMIT. What happens?",
    },
    choices: [
      {
        ko: "둘 다 확정되어 당직이 0명이 된다",
        en: "Both commit, and nobody is on call",
      },
      {
        ko: "T1 이 40001 로 실패해 당직이 한 명 남는다",
        en: "T1 fails with 40001, and one stays on call",
      },
      {
        ko: "T2 가 40001 로 실패해 당직이 한 명 남는다",
        en: "T2 fails with 40001, and one stays on call",
      },
      {
        ko: "T2 가 T1 이 끝날 때까지 기다린다",
        en: "T2 waits until T1 is finished",
      },
    ],
    answer: 0,
    explanation: {
      ko: "이 약속은 SERIALIZABLE 로 도는 트랜잭션끼리만 지켜진다. T2 가 읽은 것은 적어 두지 않으니 어긋난 차례를 알아챌 수 없다.",
      en: "The promise only holds among transactions that run at SERIALIZABLE. What T2 has read is not noted, so the contradiction cannot be seen.",
    },
  },
  {
    prompt: {
      ko: "SERIALIZABLE 을 쓰기로 했습니다. 프로그램에 꼭 있어야 하는 것은 무엇일까요?",
      en: "You have decided to use SERIALIZABLE. What does your program have to have?",
    },
    choices: [
      {
        ko: "읽는 줄마다 FOR UPDATE 를 붙이는 코드",
        en: "Code that adds FOR UPDATE to every read",
      },
      {
        ko: "트랜잭션을 한 번에 하나씩 보내는 줄 세우기",
        en: "A queue that sends one transaction at a time",
      },
      {
        ko: "직렬화 실패로 끝나면 처음부터 다시 하는 코드",
        en: "Code that starts over from the top after a serialization failure",
      },
      {
        ko: "이상 현상의 이름마다 따로 검사하는 코드",
        en: "Separate checks for each kind of anomaly",
      },
    ],
    answer: 2,
    explanation: {
      ko: "틀린 결과를 막는 방법이 한쪽을 실패시키는 것이라, 실패는 고장이 아니라 늘 있는 일이다. 줄 세우기와 검사는 데이터베이스가 맡는다.",
      en: "Making one side fail is how it prevents wrong results, so failures are normal and not a breakdown. Keeping things in order and checking is the database's job.",
    },
  },
];
