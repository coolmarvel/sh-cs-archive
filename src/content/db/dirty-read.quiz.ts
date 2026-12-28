// "더티 읽기: 확정하지 않은 값을 믿으면" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-004)
import type { QuizQuestion } from "@/lib/quiz";

export const DIRTY_READ_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "T1 이 A 를 100 에서 999 로 고치고 아직 확정하지 않았습니다. PostgreSQL 의 기본 수준에서 T2 가 A 를 읽으면 어떻게 될까요?",
      en: "T1 has changed A from 100 to 999 and has not committed. What happens when T2 reads A at the default level of PostgreSQL?",
    },
    choices: [
      { ko: "999 를 받는다", en: "It gets 999" },
      { ko: "기다리지 않고 100 을 받는다", en: "It gets 100 without waiting" },
      { ko: "T1 이 끝날 때까지 기다린다", en: "It waits until T1 is finished" },
      { ko: "오류가 난다", en: "It gets an error" },
    ],
    answer: 1,
    explanation: {
      ko: "PostgreSQL 은 확정된 옛 값을 남겨 두고 읽는 쪽에 보여 준다. 그래서 기다리지 않는다. 잠금으로 막는 데이터베이스라면 T2 가 기다린다.",
      en: "PostgreSQL keeps the old committed value and shows it to readers, so nobody waits. In a database that prevents dirty reads with locks, T2 would wait.",
    },
  },
  {
    prompt: {
      ko: "더티 읽기로 받은 값을 믿고 결정하면 위험한 까닭은 무엇일까요?",
      en: "Why is it dangerous to base a decision on a value from a dirty read?",
    },
    choices: [
      { ko: "읽는 데 시간이 너무 오래 걸려서", en: "Because the read takes too long" },
      { ko: "읽은 쪽이 그 줄을 잠가 버려서", en: "Because the reader locks the row" },
      {
        ko: "읽은 값이 나중에 반드시 확정되어서",
        en: "Because the value is certain to be committed later",
      },
      {
        ko: "읽은 값이 되돌려져 없던 값이 될 수 있어서",
        en: "Because the value may be rolled back and turn out never to have existed",
      },
    ],
    answer: 3,
    explanation: {
      ko: "고친 쪽이 ROLLBACK 하면 그 값은 한 번도 확정된 적이 없는 값이 된다. 하지만 그 값을 보고 내린 결정은 함께 되돌아가지 않는다.",
      en: "If the writer rolls back, that value was never committed at any moment. The decision based on it, however, is not rolled back with it.",
    },
  },
  {
    prompt: {
      ko: "MySQL 에서 두 트랜잭션이 모두 READ UNCOMMITTED 로 돕니다. T1 이 A 를 고치고 아직 끝내지 않았는데 T2 가 같은 줄을 고치려 하면 어떻게 될까요?",
      en: "In MySQL, two transactions both run at READ UNCOMMITTED. T1 has changed A and is not finished. What happens when T2 tries to change the same row?",
    },
    choices: [
      { ko: "T1 이 끝날 때까지 T2 가 기다린다", en: "T2 waits until T1 is finished" },
      { ko: "T2 의 값이 곧바로 덮어쓴다", en: "T2's value overwrites it at once" },
      { ko: "두 값이 더해진다", en: "The two values are added up" },
      { ko: "T1 이 되돌려진다", en: "T1 is rolled back" },
    ],
    answer: 0,
    explanation: {
      ko: "가장 약한 수준도 더티 쓰기는 막는다. 고친 쪽이 줄을 붙들고 있으므로 뒤에 온 쓰기는 기다린다.",
      en: "Even the weakest level blocks dirty writes. The writer holds on to the row, so a later write has to wait.",
    },
  },
  {
    prompt: {
      ko: "더티 쓰기를 막지 않는다고 해 봅시다. 100 이던 A 를 T1 이 999 로 고치고, 그 위에 T2 가 130 으로 고쳤습니다. 이제 T1 이 되돌릴 때 A 를 100 으로 돌려놓으면 무엇이 문제일까요?",
      en: "Suppose dirty writes were allowed. A was 100, T1 changed it to 999, and T2 changed that to 130. Now T1 rolls back. What goes wrong if A is set back to 100?",
    },
    choices: [
      { ko: "T1 이 쓴 999 가 되살아난다", en: "The 999 written by T1 comes back" },
      { ko: "A 가 음수가 된다", en: "A becomes negative" },
      { ko: "T2 가 쓴 130 까지 지워진다", en: "The 130 written by T2 is wiped out as well" },
      { ko: "아무 문제도 없다", en: "Nothing goes wrong" },
    ],
    answer: 2,
    explanation: {
      ko: "T1 만 되돌려야 하는데 T2 의 변경까지 사라진다. 그렇다고 그냥 두면 T2 가 되돌릴 때 돌아갈 값이 버려진 999 다. 어느 쪽도 맞지 않으니 처음부터 겹쳐 쓰지 못하게 한다.",
      en: "Only T1 should be undone, but T2's change disappears too. Leaving A alone is no better: if T2 rolls back later, it would return to the 999 that was thrown away. Neither works, so overlapping writes are blocked in the first place.",
    },
  },
];
