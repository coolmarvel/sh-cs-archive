// "오래 열어 둔 트랜잭션과 청소" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-005)
import type { QuizQuestion } from "@/lib/quiz";

export const OLD_SNAPSHOTS_BLOCK_CLEANUP_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 에서 T3 이 REPEATABLE READ 로 상품 표를 한 번 읽고 트랜잭션을 연 채 쉽니다. 그 뒤로 남들이 주문 표를 계속 고치고 확정합니다. 주문 표를 VACUUM 하면 그사이 생긴 죽은 버전은 어떻게 될까요?",
      en: "In PostgreSQL, T3 has read the table of products once under REPEATABLE READ and stays idle with its transaction open. From then on, others keep updating the table of orders and committing. What does VACUUM on the orders do with the versions that have died since?",
    },
    choices: [
      {
        ko: "모두 치운다. T3 은 주문 표를 읽은 적이 없다",
        en: "It clears all of them, because T3 has never read the orders",
      },
      {
        ko: "모두 치운다. 쉬는 트랜잭션은 상관없다",
        en: "It clears all of them, because an idle transaction does not matter",
      },
      {
        ko: "치우지 못한다. T3 의 스냅숏보다 뒤에 지워졌기 때문이다",
        en: "It cannot clear them, because they were deleted after T3 took its snapshot",
      },
      {
        ko: "T3 의 접속을 끊고 치운다",
        en: "It closes T3's connection and clears them",
      },
    ],
    answer: 2,
    explanation: {
      ko: "청소는 가장 오래된 스냅숏보다 먼저 지워졌는지만 본다. 그 트랜잭션이 어느 표를 읽었는지는 따지지 않는다.",
      en: "Cleaning only asks whether a version was deleted before the oldest snapshot. It does not ask which tables that transaction has read.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 기본 수준에서 표를 한 번 읽기만 하고, 확정하지 않은 채 쉬는 트랜잭션이 있습니다. 다른 표의 VACUUM 에는 어떤 영향을 줄까요?",
      en: "At PostgreSQL's default level, a transaction has read a table once, has written nothing, and is idle without committing. How does it affect VACUUM on another table?",
    },
    choices: [
      {
        ko: "막지 않는다. 읽은 문장이 끝날 때 스냅숏을 놓았다",
        en: "It does not hold it back. The snapshot was let go when the statement ended",
      },
      {
        ko: "막는다. 트랜잭션이 열려 있으면 늘 막는다",
        en: "It holds it back. An open transaction always does",
      },
      {
        ko: "막는다. 읽기도 번호를 하나 받기 때문이다",
        en: "It holds it back, because a read is given a number, too",
      },
      {
        ko: "VACUUM 이 오류로 끝난다",
        en: "VACUUM ends with an error",
      },
    ],
    answer: 0,
    explanation: {
      ko: "기본 수준은 문장마다 스냅숏을 새로 찍고 문장이 끝나면 놓는다. 쓴 것이 없으니 붙든 번호도 없다. 다만 읽은 표의 잠금은 트랜잭션이 끝날 때까지 쥐고 있다.",
      en: "The default level takes a snapshot for each statement and lets it go when the statement ends. It has written nothing, so it holds no number either. It does keep its lock on the table it read until the transaction ends.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 VACUUM (VERBOSE) 가 죽은 버전 40만 개를 'dead but not yet removable' 이라고 했습니다. 가장 먼저 할 일은 무엇일까요?",
      en: "In PostgreSQL, VACUUM (VERBOSE) reports 400,000 versions as 'dead but not yet removable'. What should you do first?",
    },
    choices: [
      {
        ko: "VACUUM 을 몇 번 더 돌린다",
        en: "Run VACUUM a few more times",
      },
      {
        ko: "자동 청소의 문턱을 낮춘다",
        en: "Lower the threshold of autovacuum",
      },
      {
        ko: "표에 색인을 더 만든다",
        en: "Create more indexes on the table",
      },
      {
        ko: "옛 스냅숏이나 번호를 붙들고 있는 쪽을 찾아 끝낸다",
        en: "Find whoever is holding on to an old snapshot or number, and end it",
      },
    ],
    answer: 3,
    explanation: {
      ko: "누군가 아직 볼 수 있다고 쳐서 남긴 것이다. 붙든 쪽이 그대로면 몇 번을 돌려도 같고, 더 자주 돌려도 같다. pg_stat_activity 에서 오래된 트랜잭션부터 찾는다.",
      en: "They were kept because somebody might still see them. As long as that somebody is there, more runs change nothing, and neither do more frequent ones. Start with the oldest transactions in pg_stat_activity.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 A 가 100 에서 80 으로 바뀌고 확정된 뒤, T3 이 스냅숏을 찍어 계속 쥐고 있습니다. 그 뒤 A 가 60, 50 으로 차례로 바뀌고 모두 확정했습니다. 지금 VACUUM 을 하면 A 의 옛 버전 100, 80, 60 가운데 무엇이 치워질까요?",
      en: "In PostgreSQL, A changed from 100 to 80, and that was committed. Then T3 took a snapshot, which it still holds. After that, A changed to 60 and then to 50, all of it committed. Of the old versions 100, 80 and 60, which does VACUUM clear now?",
    },
    choices: [
      {
        ko: "100 과 60. T3 이 볼 수 있는 80 은 남는다",
        en: "100 and 60. Only the 80 that T3 can see is kept",
      },
      {
        ko: "100 하나",
        en: "Only the 100",
      },
      {
        ko: "하나도 치워지지 않는다",
        en: "None of them",
      },
      {
        ko: "셋 다",
        en: "All three",
      },
    ],
    answer: 1,
    explanation: {
      ko: "100 은 T3 의 스냅숏보다 먼저 지워졌고, 80 과 60 은 그 뒤에 지워졌다. 60 은 아무도 볼 수 없지만, PostgreSQL 은 가장 오래된 번호 하나로만 가르므로 함께 남긴다.",
      en: "The 100 was deleted before T3 took its snapshot, and the 80 and the 60 after it. Nobody can see the 60, but PostgreSQL decides by the single oldest number, so it keeps that one as well.",
    },
  },
];
