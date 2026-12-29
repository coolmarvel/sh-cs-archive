// "논리 복제" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-008)
import type { QuizQuestion } from "@/lib/quiz";

export const LOGICAL_REPLICATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 을 17에서 19로 올리려고 합니다. 새 판의 서버를 옆에 세워 옛 서버를 따라오게 해 두었다가, 다 따라오면 앱을 옮길 생각입니다. 어느 복제를 써야 할까요?",
      en: "You want to move from PostgreSQL 17 to 19. The plan is to set up a server of the new version next to the old one, let it follow the old one, and move the apps once it has caught up. Which kind of replication does this need?",
    },
    choices: [
      {
        ko: "논리 복제. 줄의 변경만 보내므로 두 서버의 큰 판이 달라도 된다",
        en: "Logical replication. It sends only row changes, so the major versions may differ",
      },
      {
        ko: "스트리밍 복제. 로그를 그대로 보내므로 큰 판이 달라도 된다",
        en: "Streaming replication. It sends the log as it is, so the major versions may differ",
      },
      {
        ko: "스트리밍 복제. 옮기기 전에도 새 서버가 쓰기를 받아야 한다",
        en: "Streaming replication. The new server has to take writes even before the move",
      },
      {
        ko: "어느 쪽도 안 된다. 큰 판이 다르면 복제할 수 없다",
        en: "Neither. Servers of different major versions cannot replicate",
      },
    ],
    answer: 0,
    explanation: {
      ko: "스트리밍 복제는 페이지를 고친 기록을 그대로 다시 하므로 큰 판이 같아야 한다. 논리 복제는 표와 열의 이름으로 된 변경을 보낸다.",
      en: "Streaming replication redoes changes to pages as they are, so the major version has to be the same. Logical replication sends changes in terms of tables and columns.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 논리 복제로 보내는 회원 표에서 쓰지 않는 fax 열을 없애려고 합니다. 비워 둘 수 있는 열이고, 회원은 계속 새로 들어옵니다. 복제가 멈추지 않는 차례는 어느 것일까요?",
      en: "A members table is replicated with PostgreSQL logical replication, and you want to remove its unused fax column. The column may be left empty, and new members keep coming in. Which order keeps replication from stopping?",
    },
    choices: [
      {
        ko: "받는 쪽에서 먼저 없애고, 그다음 보내는 쪽에서 없앤다",
        en: "Drop it on the subscriber first, then on the publisher",
      },
      { ko: "어느 쪽에서 먼저 없애도 멈춘다", en: "It stops whichever side goes first" },
      {
        ko: "보내는 쪽에서 먼저 없애고, 그다음 받는 쪽에서 없앤다",
        en: "Drop it on the publisher first, then on the subscriber",
      },
      {
        ko: "보내는 쪽에서만 없앤다. 받는 쪽에서는 저절로 없어진다",
        en: "Drop it on the publisher only. It then disappears on the subscriber by itself",
      },
    ],
    answer: 2,
    explanation: {
      ko: "받는 쪽에 없는 열이 건너오면 멈춘다. 보내는 쪽에서 먼저 없애면 그 열은 더 오지 않고, 받는 쪽에 남은 열은 새로 오는 줄에서 비어 있을 뿐이다. 열을 더할 때와 차례가 반대다.",
      en: "Replication stops when a column arrives that the subscriber does not have. If the publisher drops it first, the column no longer arrives, and the one left on the subscriber is simply empty in the rows that arrive from then on. The order is the reverse of adding a column.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 논리 복제가 부딪쳐 멈췄습니다. 막힌 트랜잭션은 줄 100개를 넣은 것이고, 받는 쪽에 같은 키가 이미 있던 줄은 하나입니다. 이 트랜잭션을 건너뛰게(SKIP) 하면 받는 쪽에 들어가지 못하는 변경은 몇 개일까요?",
      en: "PostgreSQL logical replication has stopped because of a conflict. The transaction that is stuck inserted 100 rows, and for one of them the subscriber already had the same key. If you skip this transaction, how many of its changes do not make it to the subscriber?",
    },
    choices: [
      { ko: "0개", en: "0" },
      { ko: "1개", en: "1" },
      { ko: "99개", en: "99" },
      { ko: "100개", en: "100" },
    ],
    answer: 3,
    explanation: {
      ko: "부딪친 줄만 빼는 것이 아니라 트랜잭션을 통째로 건너뛴다. 건너뛰는 대신 부딪친 줄을 받는 쪽에서 지우면 100개가 모두 들어온다.",
      en: "It skips the whole transaction, not just the row in conflict. If you delete the conflicting row on the subscriber instead of skipping, all 100 get in.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 기록 표 하나를 논리 복제로 내놓았습니다. 그 뒤로 이 표에 INSERT 는 되는데, 늘 되던 UPDATE 가 보내는 쪽에서 오류로 거절됩니다. 무엇을 해 주면 될까요?",
      en: "In PostgreSQL you published a table of records for logical replication. Since then, INSERT still works on the table, but an UPDATE that always used to work is refused with an error on the publisher. What fixes it?",
    },
    choices: [
      { ko: "받는 쪽 서버를 다시 켠다", en: "Restart the subscriber" },
      {
        ko: "두 쪽의 그 표에 기본 키를 둔다",
        en: "Give the table a primary key on both servers",
      },
      {
        ko: "받는 쪽의 그 표에 색인을 하나 더 둔다",
        en: "Add another index to the table on the subscriber",
      },
      {
        ko: "접속하는 사용자에게 쓰기 권한을 준다",
        en: "Give the connecting user permission to write",
      },
    ],
    answer: 1,
    explanation: {
      ko: "고친 줄이 어느 줄인지 받는 쪽에 알려 줄 키가 없어서다. 보내는 쪽에만 키를 두면 이번에는 받는 쪽에서 멈춘다. 넣을 때는 찾을 줄이 없으니 키가 없어도 된다.",
      en: "There is no key that could tell the subscriber which row was updated. With a key on the publisher only, it would be the subscriber that stops. An insert has no row to find, so it works without one.",
    },
  },
];
