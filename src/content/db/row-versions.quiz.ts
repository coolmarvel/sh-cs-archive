// "행 버전" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-005)
import type { QuizQuestion } from "@/lib/quiz";

export const ROW_VERSIONS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 에서 T1 이 잔액 100 을 70 으로 고치고 아직 확정하지 않았습니다. 지금 표에는 무엇이 있을까요?",
      en: "In PostgreSQL, T1 has changed a balance from 100 to 70 and has not committed yet. What is in the table now?",
    },
    choices: [
      {
        ko: "70 하나. 100 은 덮어써져 없다",
        en: "Only 70. The 100 has been overwritten",
      },
      {
        ko: "100 하나. 70 은 확정할 때 쓴다",
        en: "Only 100. The 70 is written on commit",
      },
      {
        ko: "T1 의 번호가 지운 번호로 적힌 100, 그리고 새로 쓴 70",
        en: "The 100 with T1's number written on it as the deleter, and a new 70",
      },
      {
        ko: "아무 번호도 적히지 않은 100 과 70",
        en: "100 and 70, with no numbers on either",
      },
    ],
    answer: 2,
    explanation: {
      ko: "고치기는 옛 버전에 지운 번호를 적고 새 버전을 빈자리에 쓰는 일이다. 그래서 그동안에도 남들은 100 을 읽는다.",
      en: "An update writes its number on the old version and puts a new version in an empty space. That is why others can still read 100 in the meantime.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 방금 시작한 트랜잭션으로 읽으니 어떤 줄이 보이는데, 숨은 열 xmax 를 보니 0 이 아닙니다. 어떻게 된 일일 수 있을까요?",
      en: "In PostgreSQL, a transaction you have just started can see a row, and yet the hidden column xmax of that row is not 0. What may have happened?",
    },
    choices: [
      {
        ko: "그 줄을 지우려던 트랜잭션이 되돌려졌다",
        en: "The transaction that wanted to delete the row was rolled back",
      },
      {
        ko: "그 줄을 지운 트랜잭션이 오래전에 확정했다",
        en: "The transaction that deleted the row committed long ago",
      },
      {
        ko: "넣은 뒤로 아무도 그 줄을 고치거나 지우거나 붙들지 않았다",
        en: "Since it was added, nobody has changed, deleted or held the row",
      },
      {
        ko: "그 줄의 값이 비어 있다",
        en: "The row has no value in it",
      },
    ],
    answer: 0,
    explanation: {
      ko: "되돌려도 적어 둔 번호는 지우지 않는다. 지운 쪽이 되돌려졌으니 지우지 않은 셈이라 줄이 보인다. 지운 쪽이 오래전에 확정했다면 방금 시작한 트랜잭션에는 보이지 않는다.",
      en: "A rollback does not erase the number. Since the deleter was rolled back, nothing was deleted, and the row is visible. If the deleter had committed long ago, a transaction that has just started would not see it.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 긴 보고서가 REPEATABLE READ 로 표를 읽는 중입니다. 다른 트랜잭션이 이미 읽힌 줄을 고치려 하면 어떻게 될까요?",
      en: "In PostgreSQL, a long report is reading a table at REPEATABLE READ. What happens when another transaction wants to change a row the report has already read?",
    },
    choices: [
      {
        ko: "보고서가 끝날 때까지 고치는 쪽이 기다린다",
        en: "The change waits until the report is done",
      },
      {
        ko: "보고서가 오류로 끝난다",
        en: "The report ends in an error",
      },
      {
        ko: "보고서가 그 줄을 다시 읽으면 고친 값이 나온다",
        en: "If the report reads the row again, it gets the changed value",
      },
      {
        ko: "고치는 쪽은 바로 새 버전을 쓰고, 보고서는 옛 버전을 계속 본다",
        en: "The change writes a new version right away, and the report keeps seeing the old one",
      },
    ],
    answer: 3,
    explanation: {
      ko: "고치는 쪽은 보고서가 보는 버전을 없애지 않고 새 버전을 따로 쓴다. 그래서 어느 쪽도 기다리지 않는다.",
      en: "The change does not remove the version the report is looking at. It writes a separate one, so neither side waits.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 10만 줄을 모두 고친 뒤 되돌렸습니다. 치우는 일이 아직 없었다면 표의 크기는 어떨까요?",
      en: "In PostgreSQL, you changed all 100,000 rows and then rolled back. If nothing has been cleared away yet, how big is the table?",
    },
    choices: [
      {
        ko: "고치기 전의 크기로 돌아간다",
        en: "It goes back to the size it had before",
      },
      {
        ko: "커진 채 그대로다. 새로 쓴 버전이 자리에 남는다",
        en: "It stays bigger, because the new versions remain in place",
      },
      {
        ko: "처음부터 커지지 않는다. 고친 값은 확정할 때 쓴다",
        en: "It never grew, because changed values are written on commit",
      },
      {
        ko: "되돌린 줄이 지워져 처음보다 작아진다",
        en: "It gets smaller than before, because the rolled-back rows are deleted",
      },
    ],
    answer: 1,
    explanation: {
      ko: "되돌리기는 그 트랜잭션의 상태만 바꾼다. 새로 쓴 10만 버전은 아무에게도 보이지 않은 채 자리를 차지한다.",
      en: "A rollback only changes the status of the transaction. The 100,000 new versions take up space, although nobody can see them.",
    },
  },
];
