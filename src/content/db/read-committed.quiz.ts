// "READ COMMITTED: 문장마다 새로 찍는 스냅숏" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-004)
import type { QuizQuestion } from "@/lib/quiz";

export const READ_COMMITTED_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 의 READ COMMITTED 는 스냅숏을 언제 새로 찍을까요?",
      en: "When does READ COMMITTED in PostgreSQL take a new snapshot?",
    },
    choices: [
      { ko: "BEGIN 을 보낼 때 한 번만", en: "Only once, at BEGIN" },
      {
        ko: "다른 트랜잭션이 확정할 때마다",
        en: "Every time another transaction commits",
      },
      { ko: "문장을 시작할 때마다", en: "Every time a statement starts" },
      { ko: "COMMIT 을 보낼 때 한 번만", en: "Only once, at COMMIT" },
    ],
    answer: 2,
    explanation: {
      ko: "문장마다 새로 찍고 그 문장이 끝나면 버린다. 그래서 한 트랜잭션 안에서도 문장이 바뀌면 그사이 확정된 값이 보인다.",
      en: "It takes one per statement and drops it when the statement ends. That is why, even within a transaction, the next statement sees what has been committed in between.",
    },
  },
  {
    prompt: {
      ko: "X 와 Y 에 50 씩 있습니다. READ COMMITTED 로 도는 T1 이 X 를 읽은 뒤, T2 가 X 에서 Y 로 40 을 옮기고 확정했습니다. 이어서 T1 이 Y 를 읽어 두 값을 더하면 얼마일까요? PostgreSQL 입니다.",
      en: "X and Y hold 50 each. T1, running at READ COMMITTED in PostgreSQL, reads X. Then T2 moves 40 from X to Y and commits. T1 goes on to read Y and adds the two values. What is the total?",
    },
    choices: [
      { ko: "100", en: "100" },
      { ko: "140", en: "140" },
      { ko: "60", en: "60" },
      { ko: "90", en: "90" },
    ],
    answer: 1,
    explanation: {
      ko: "X 는 옮기기 전의 50, Y 는 옮긴 뒤의 90 이다. 둘 다 진짜 값이지만 서로 다른 순간의 것이라 합이 어긋난다. 이것이 읽기 스큐다.",
      en: "X is the 50 from before the move, and Y the 90 from after it. Both are real values, but from different moments, so the total does not fit. This is read skew.",
    },
  },
  {
    prompt: {
      ko: "한 트랜잭션에서 줄 수를 두 번 셌더니 2건이었다가 3건이 되었습니다. 처음의 두 줄은 그대로이고, 다른 트랜잭션이 한 줄을 넣어 확정했습니다. 이 어긋남의 이름은 무엇일까요?",
      en: "A transaction counts rows twice and gets 2 first, then 3. The first two rows are unchanged, and another transaction has inserted a row and committed. What is this mismatch called?",
    },
    choices: [
      { ko: "더티 읽기", en: "A dirty read" },
      { ko: "더티 쓰기", en: "A dirty write" },
      { ko: "읽기 스큐", en: "Read skew" },
      { ko: "팬텀", en: "A phantom" },
    ],
    answer: 3,
    explanation: {
      ko: "읽었던 줄이 바뀐 것이 아니라 없던 줄이 나타났다. 읽은 줄을 잠가 두어도 막을 수 없어서 따로 이름이 있다.",
      en: "No row that was read has changed; a row that was not there has appeared. Locking the rows already read cannot prevent it, which is why it has a name of its own.",
    },
  },
  {
    prompt: {
      ko: "READ COMMITTED 인 PostgreSQL 에서 X 와 Y 의 합이 늘 맞게 하려면 어떻게 묻는 것이 가장 간단할까요?",
      en: "In PostgreSQL at READ COMMITTED, what is the simplest way to always get the right total of X and Y?",
    },
    choices: [
      {
        ko: "SELECT 하나로 두 줄을 함께 더한다",
        en: "Add both rows in a single SELECT",
      },
      { ko: "X 와 Y 를 따로 읽고 빨리 더한다", en: "Read X and Y separately, but add quickly" },
      { ko: "SELECT 마다 COMMIT 을 보낸다", en: "Send COMMIT after every SELECT" },
      { ko: "Y 를 먼저 읽고 X 를 나중에 읽는다", en: "Read Y first and X second" },
    ],
    answer: 0,
    explanation: {
      ko: "한 문장은 스냅숏 하나에서 읽으므로 두 값이 같은 순간의 것이다. 따로 읽으면 차례를 바꾸거나 서둘러도 그사이에 남이 끼어들 수 있다.",
      en: "One statement reads from one snapshot, so both values come from the same moment. If they are read separately, someone can always slip in between, however fast you are and whichever comes first.",
    },
  },
];
