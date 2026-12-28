// "확정은 한 곳에 적는다" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-005)
import type { QuizQuestion } from "@/lib/quiz";

export const COMMIT_IS_ONE_RECORD_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 에서 저장점 없이 100만 줄을 고친 트랜잭션이 확정합니다. 고친 줄들에는 무슨 일이 일어날까요?",
      en: "In PostgreSQL, a transaction without savepoints has changed a million rows and now commits. What happens to the rows it changed?",
    },
    choices: [
      {
        ko: "아무 일도 없다. 그 트랜잭션의 상태만 바뀐다",
        en: "Nothing. Only the status of the transaction changes",
      },
      {
        ko: "줄마다 '확정' 이라고 바로 표시된다",
        en: "Each of them is marked as committed right away",
      },
      {
        ko: "새 버전이 옛 버전의 자리로 옮겨진다",
        en: "The new versions move into the places of the old ones",
      },
      {
        ko: "옛 버전 100만 개가 지워진다",
        en: "A million old versions are deleted",
      },
    ],
    answer: 0,
    explanation: {
      ko: "줄에는 번호만 적혀 있다. 번호 하나의 상태가 확정으로 바뀌면 그 번호가 적힌 줄이 모두 확정된 것이 된다.",
      en: "The rows only carry the number. Once the status of that one number says committed, every row with it counts as committed.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 줄을 넣다가 되돌렸습니다. 바로 뒤에 그 줄들은 어떻게 되어 있을까요?",
      en: "In PostgreSQL, a transaction adds rows and is rolled back. What about those rows right afterwards?",
    },
    choices: [
      {
        ko: "디스크에서 지워지고 파일이 줄어든다",
        en: "They are erased from the disk, and the file shrinks",
      },
      {
        ko: "언두 로그로 옮겨진다",
        en: "They are moved to an undo log",
      },
      {
        ko: "다른 트랜잭션이 확정할 때까지 보인다",
        en: "They are visible until another transaction commits",
      },
      {
        ko: "페이지에 남아 있지만 아무에게도 보이지 않는다",
        en: "They are still on the page, but nobody can see them",
      },
    ],
    answer: 3,
    explanation: {
      ko: "되돌리기도 상태만 바꾼다. 넣은 번호가 되돌림이니 보이지 않고, 자리는 나중에 따로 치운다.",
      en: "A rollback also changes only the status. The rows are not visible because their number was rolled back, and the space is cleared later.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에 많은 줄을 넣고 디스크에 다 내렸습니다. 그 뒤 처음 돌린 SELECT 가 페이지를 바꾼 까닭은 무엇일까요?",
      en: "Many rows were added in PostgreSQL and fully written to disk. Then the first SELECT changed the pages. Why?",
    },
    choices: [
      {
        ko: "읽은 줄을 혼자 쥐려고 번호를 적었기 때문",
        en: "It wrote its number on the rows to hold them",
      },
      {
        ko: "넣은 쪽이 확정했다는 표시를 줄에 남겼기 때문",
        en: "It marked the rows as added by a committed transaction",
      },
      {
        ko: "읽은 차례대로 줄을 다시 정렬했기 때문",
        en: "It sorted the rows into the order of reading",
      },
      {
        ko: "읽은 횟수를 줄마다 세어 적기 때문",
        en: "It counts on every row how often it was read",
      },
    ],
    answer: 1,
    explanation: {
      ko: "처음 읽는 쪽이 상태표에서 찾은 결과를 줄에 표시해 둔다. 다음부터는 표시가 있어 다시 적지 않는다.",
      en: "The first reader notes the result from the status table on the row. After that the marks are there and need not be written again.",
    },
  },
  {
    prompt: {
      ko: "줄을 고치던 중에 PostgreSQL 서버가 갑자기 꺼졌다가 다시 켜졌습니다. 확정하지 못한 그 트랜잭션은 어떻게 될까요?",
      en: "A PostgreSQL server goes down in the middle of a change and starts again. What about the transaction that never got to commit?",
    },
    choices: [
      {
        ko: "이어서 돌고, 끝나면 확정된다",
        en: "It goes on where it stopped and commits at the end",
      },
      {
        ko: "사람이 확정할지 되돌릴지 정할 때까지 줄을 쥐고 기다린다",
        en: "It holds its rows until someone decides to commit or roll back",
      },
      {
        ko: "확정 기록이 없으니 되돌린 것으로 친다",
        en: "It has no commit record, so it counts as rolled back",
      },
      {
        ko: "고친 줄을 모두 찾아 옛 값으로 고친 뒤에야 서버가 켜진다",
        en: "The server starts only after it has restored every changed row",
      },
    ],
    answer: 2,
    explanation: {
      ko: "확정하지 않았고 하는 중도 아닌 번호는 되돌린 것으로 본다. 그 번호가 쓴 버전은 아무에게도 보이지 않는다.",
      en: "A number that is neither committed nor running counts as rolled back. The versions it wrote are not visible to anyone.",
    },
  },
];
