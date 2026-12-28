// "언두 로그: 옛 값을 따로 두는 방법" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-005)
import type { QuizQuestion } from "@/lib/quiz";

export const UNDO_LOG_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "MySQL(InnoDB)에서 한 줄의 값을 고칩니다. 옛 값은 어디로 갈까요?",
      en: "You change a value in a row in MySQL (InnoDB). Where does the old value go?",
    },
    choices: [
      {
        ko: "표 안의 빈자리에 새 줄로 남는다",
        en: "It stays in the table as another row",
      },
      {
        ko: "확정할 때까지 고친 프로그램이 들고 있는다",
        en: "The program that made the change keeps it until the commit",
      },
      {
        ko: "언두 로그에 적히고, 표의 줄은 그 자리에서 바뀐다",
        en: "It is written to the undo log, and the row in the table is changed in place",
      },
      { ko: "바로 사라진다", en: "It is gone at once" },
    ],
    answer: 2,
    explanation: {
      ko: "옛 값을 먼저 적은 다음 줄을 고친다. 줄에는 옛 값이 있는 곳도 적어 두어, 되돌리거나 옛 스냅숏으로 읽을 때 찾아간다.",
      en: "The old value is written down first, and then the row is changed. The row points to the old value, so a rollback or an old snapshot can find it.",
    },
  },
  {
    prompt: {
      ko: "MySQL(InnoDB)에서 아침에 스냅숏을 찍은 보고서가 아직 도는데, 그사이 재고 한 줄이 5만 번 고쳐졌습니다. 보고서가 그 줄을 읽으면 어떻게 될까요?",
      en: "In MySQL (InnoDB), a report took its snapshot in the morning and is still running. Meanwhile one stock row was changed 50,000 times. What happens when the report reads that row?",
    },
    choices: [
      {
        ko: "언두 로그를 5만 걸음쯤 거슬러 가서 아침의 값을 읽는다",
        en: "It walks back about 50,000 steps in the undo log and reads the value from the morning",
      },
      {
        ko: "가장 새 값을 바로 읽는다",
        en: "It reads the newest value right away",
      },
      {
        ko: "고치는 쪽이 모두 끝날 때까지 기다린다",
        en: "It waits until all the writers are done",
      },
      {
        ko: "옛 값이 지워져서 오류가 난다",
        en: "It fails, because the old value has been cleared",
      },
    ],
    answer: 0,
    explanation: {
      ko: "볼 수 있는 값이 나올 때까지 하나씩 거슬러 간다. 옛 값은 그것을 볼 스냅숏이 남아 있는 동안 지우지 않는다.",
      en: "It goes back one value at a time until it finds one it can see. Old values are not cleared while a snapshot can still see them.",
    },
  },
  {
    prompt: {
      ko: "MySQL(InnoDB)에서 30만 줄을 고친 트랜잭션을 되돌립니다. 확정할 때보다 훨씬 오래 걸리는 까닭은 무엇일까요?",
      en: "A transaction in MySQL (InnoDB) has changed 300,000 rows and is rolled back. Why does this take much longer than a commit?",
    },
    choices: [
      {
        ko: "다른 트랜잭션이 모두 끝나기를 기다리기 때문",
        en: "It waits for all other transactions to end",
      },
      {
        ko: "표 전체를 새 파일로 베끼기 때문",
        en: "It copies the whole table to a new file",
      },
      {
        ko: "되돌릴 때만 로그를 디스크에 내리기 때문",
        en: "Only a rollback has to write the log to disk",
      },
      {
        ko: "줄마다 옛 값을 다시 써넣기 때문",
        en: "It writes the old value back into each of the rows",
      },
    ],
    answer: 3,
    explanation: {
      ko: "새 값은 이미 줄에 있으니 확정할 때는 옮길 것이 없다. 되돌릴 때는 고친 줄을 하나씩 옛 값으로 되살려야 한다.",
      en: "The new values are already in the rows, so a commit has nothing to move. A rollback has to restore every changed row, one at a time.",
    },
  },
  {
    prompt: {
      ko: "옛 버전을 표에 쌓는 PostgreSQL 과 언두 로그에 적는 InnoDB 를 견줍니다. 두 쪽에 모두 맞는 말은 무엇일까요?",
      en: "PostgreSQL piles up old versions in the table, and InnoDB writes them to an undo log. What is true for both?",
    },
    choices: [
      {
        ko: "되돌리기는 고친 줄의 수와 상관없이 금방 끝난다",
        en: "A rollback is over quickly, however many rows were changed",
      },
      {
        ko: "아무도 볼 수 없게 된 옛 값은 나중에 치워야 한다",
        en: "Old values that nobody can see any more have to be cleared later",
      },
      {
        ko: "표에는 줄마다 가장 새 값 하나만 있다",
        en: "The table holds only the newest value of each row",
      },
      {
        ko: "고칠 때마다 표에 새 버전이 하나씩 늘어난다",
        en: "Every change adds one more version to the table",
      },
    ],
    answer: 1,
    explanation: {
      ko: "옛 값을 두는 곳이 다를 뿐, 쌓이는 것은 같다. 금방 끝나는 되돌리기는 PostgreSQL 의 이야기이고, 표에 새 값만 두는 것은 InnoDB 의 이야기다.",
      en: "They keep old values in different places, but in both of them they pile up. The quick rollback is PostgreSQL, and a table with only the newest values is InnoDB.",
    },
  },
];
