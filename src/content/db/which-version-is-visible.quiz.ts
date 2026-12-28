// "스냅숏: 어느 버전이 보이나" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-005)
import type { QuizQuestion } from "@/lib/quiz";

export const WHICH_VERSION_IS_VISIBLE_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 이 스냅숏을 찍을 때 적어 두는 것은 무엇일까요?",
      en: "What does PostgreSQL note down when it takes a snapshot?",
    },
    choices: [
      { ko: "읽을 표의 모든 줄", en: "Every row of the table that will be read" },
      { ko: "마지막으로 바뀐 줄들의 옛 값", en: "The old values of the rows changed last" },
      { ko: "찍은 때의 시각", en: "The time of day when it was taken" },
      {
        ko: "그 순간 누가 끝났고 누가 하는 중인지를 가릴 수 있는 번호들",
        en: "Numbers that tell who was done and who was still running at that moment",
      },
    ],
    answer: 3,
    explanation: {
      ko: "표는 베끼지 않는다. 번호 몇 개만 적어 두고, 버전마다 적힌 두 번호를 거기에 견주어 보일지 정한다.",
      en: "The table is not copied. A few numbers are noted down, and the two numbers on each version are compared with them to decide whether it is visible.",
    },
  },
  {
    prompt: {
      ko: "21번이 넣고 24번이 지운 버전이 있습니다. 21번은 내가 스냅숏을 찍기 전에 확정했고, 스냅숏에는 24번이 하는 중이라고 적혀 있습니다. 이 버전은 어떻게 보일까요?",
      en: "A version was added by 21 and deleted by 24. Number 21 had committed before my snapshot was taken, and the snapshot says that 24 is still running. What happens to this version?",
    },
    choices: [
      {
        ko: "보이지 않는다. 지운 번호가 적혀 있다",
        en: "It is not visible, because a deleter is written on it",
      },
      {
        ko: "보인다. 끝나지 않은 쪽이 지운 것은 지우지 않은 셈이다",
        en: "It is visible. A delete by someone who is not done does not count",
      },
      {
        ko: "24번이 끝날 때까지 기다린 뒤 정한다",
        en: "The decision waits until 24 is done",
      },
      { ko: "오류가 난다", en: "Reading it causes an error" },
    ],
    answer: 1,
    explanation: {
      ko: "넣은 쪽은 스냅숏을 찍기 전에 확정했고 지운 쪽은 그때 끝나지 않았으니 보인다. 나중에 24번이 확정해도 이 스냅숏으로는 계속 보인다.",
      en: "The one that added it had committed before the snapshot was taken and the deleter was not done by then, so it is visible. It stays visible to this snapshot even if 24 commits later.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 REPEATABLE READ 트랜잭션이 첫 문장에서 읽을 때 30번은 하는 중이었습니다. 그 뒤 30번이 확정했습니다. 같은 트랜잭션에서 30번이 고친 줄을 다시 읽으면 무엇이 보일까요?",
      en: "Number 30 was running when a REPEATABLE READ transaction in PostgreSQL ran its first statement. Then 30 committed. What does the same transaction see when it reads a row changed by 30 again?",
    },
    choices: [
      {
        ko: "고치기 전의 값. 스냅숏에는 30번이 하는 중으로 남아 있다",
        en: "The value from before the change. In the snapshot, 30 is still marked as running",
      },
      {
        ko: "고친 값. 이미 확정했기 때문이다",
        en: "The changed value, because it has been committed",
      },
      {
        ko: "두 값이 두 줄로 함께 나온다",
        en: "Both values, as two rows",
      },
      {
        ko: "아무것도 나오지 않는다. 옛 버전은 지워졌다",
        en: "Nothing, because the old version has been deleted",
      },
    ],
    answer: 0,
    explanation: {
      ko: "이 수준은 처음 찍은 스냅숏을 끝까지 쓴다. 30번이 끝난 것은 스냅숏에 적혀 있지 않다.",
      en: "This level uses its first snapshot to the end, and that snapshot does not know that 30 is done.",
    },
  },
  {
    prompt: {
      ko: "스냅숏에 '이 번호까지 끝났다' 하나만 적지 않고, 하는 중인 번호들을 따로 적는 까닭은 무엇일까요?",
      en: 'Why does a snapshot list the running numbers instead of just saying "done up to this number"?',
    },
    choices: [
      {
        ko: "번호가 같은 트랜잭션이 여럿 있기 때문",
        en: "Several transactions share the same number",
      },
      {
        ko: "읽기만 하는 트랜잭션도 번호를 하나씩 받기 때문",
        en: "Transactions that only read get a number, too",
      },
      {
        ko: "번호가 작은 트랜잭션이 더 늦게 끝날 수 있기 때문",
        en: "A transaction with a lower number may be done later",
      },
      {
        ko: "되돌린 번호는 다음 트랜잭션이 다시 쓰기 때문",
        en: "The next transaction reuses the number of one that was rolled back",
      },
    ],
    answer: 2,
    explanation: {
      ko: "번호는 처음 쓴 차례로 받지만 끝나는 차례는 저마다 다르다. 목록이 없으면 하는 중인 작은 번호의 값까지 보게 된다.",
      en: "Numbers follow the order of the first write, but transactions end in any order. Without the list, you would also see what a lower number that is still running has written.",
    },
  },
];
