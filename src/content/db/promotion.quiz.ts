// "승격" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-008)
import type { QuizQuestion } from "@/lib/quiz";

export const PROMOTION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "비동기 스트리밍 복제를 쓰는 PostgreSQL 에서 주 서버의 디스크가 망가져 대기 서버를 승격했습니다. 고장 직전에 '확정했다' 는 답을 받은 결제 몇 건이 새 주 서버에 없습니다. 왜일까요?",
      en: "A PostgreSQL primary with asynchronous streaming replication loses its disk, and the standby is promoted. A few payments that had been confirmed just before the failure are not on the new primary. Why?",
    },
    choices: [
      {
        ko: "승격할 때 가장 최근의 확정 몇 개를 되돌리기 때문이다",
        en: "A promotion undoes the most recent commits",
      },
      {
        ko: "확정했다는 답이 주 서버의 디스크에 내리기도 전에 나갔기 때문이다",
        en: "They were confirmed before they were even on the primary's own disk",
      },
      {
        ko: "그 결제의 로그가 건너가기 전에 주 서버를 잃었기 때문이다",
        en: "The primary was lost before the log of those payments had crossed",
      },
      {
        ko: "대기 서버의 읽기 전용 접속이 그 결제를 막았기 때문이다",
        en: "Read-only connections on the standby blocked those payments",
      },
    ],
    answer: 2,
    explanation: {
      ko: "비동기 복제의 주 서버는 대기 서버가 받았는지 묻지 않고 답한다. 승격한 서버는 받아 둔 로그까지만 다시 할 수 있다.",
      en: "With asynchronous replication the primary answers without asking whether the standby has it. The promoted server can only replay the log it has received.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 주 서버를 잃었습니다. 스트리밍으로 받고 있던 대기 서버 셋에 pg_last_wal_receive_lsn() 을 물으니 a 는 5/3C001A20, b 는 5/3BFFE4C0, c 는 5/3C0091F8 입니다. 잃는 확정을 가장 줄이려면 어느 것을 승격할까요?",
      en: "A PostgreSQL primary is lost. Three standbys that were streaming from it are asked for pg_last_wal_receive_lsn(): a says 5/3C001A20, b says 5/3BFFE4C0 and c says 5/3C0091F8. Which one should be promoted to lose the fewest commits?",
    },
    choices: [
      { ko: "c", en: "c" },
      { ko: "a", en: "a" },
      { ko: "b", en: "b" },
      {
        ko: "셋 모두 같은 주 서버를 따랐으니 어느 것이든 같다",
        en: "Any of them, since all three followed the same primary",
      },
    ],
    answer: 0,
    explanation: {
      ko: "위치는 16진수이고 클수록 더 멀리 받은 것이다. 5/3BFFE4C0, 5/3C001A20, 5/3C0091F8 의 차례이니 c 가 가장 많이 받았다.",
      en: "The positions are hexadecimal, and a larger one means more has been received. The order is 5/3BFFE4C0, 5/3C001A20, 5/3C0091F8, so c has received the most.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 주 서버와 대기 서버 사이의 길만 끊겼습니다. 앱들은 여전히 주 서버에 쓰고 있습니다. 감시 도구가 '로그가 오지 않는다' 만 보고 대기 서버를 승격한 뒤, 앱의 절반을 그쪽으로 돌렸습니다. 무슨 일이 생길까요?",
      en: "Only the path between a PostgreSQL primary and its standby is cut. The apps are still writing to the primary. A monitoring tool sees nothing but 'no log is arriving', promotes the standby and points half of the apps at it. What happens?",
    },
    choices: [
      {
        ko: "주 서버가 승격을 알아채고 스스로 읽기만 받는다",
        en: "The primary notices the promotion and becomes read-only by itself",
      },
      {
        ko: "승격한 서버가 쓰기를 모두 거절해 앱의 절반이 멈춘다",
        en: "The promoted server refuses every write, and half of the apps stop",
      },
      {
        ko: "길이 다시 이어지면 두 서버의 쓰기가 저절로 합쳐진다",
        en: "Once the path is back, the writes on the two servers are merged automatically",
      },
      {
        ko: "두 서버가 저마다 쓰기를 확정해, 서로 다른 데이터가 쌓인다",
        en: "Both servers commit writes of their own, and their data drifts apart",
      },
    ],
    answer: 3,
    explanation: {
      ko: "옛 주 서버는 승격한 것을 모르고 계속 쓰기를 받는다. 그래서 승격하기 전에 옛 주 서버를 확실히 끄거나 떼어 놓아야 한다.",
      en: "The old primary knows nothing of the promotion and keeps taking writes. That is why it has to be off or cut off for sure before the standby is promoted.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 서버를 손보려고 자리를 바꿨습니다. 대기 서버를 먼저 승격하고, 5분 동안 앱을 하나씩 새 주 서버로 돌린 뒤 옛 주 서버를 껐습니다. 그 5분 동안 옛 주 서버가 확정한 주문은 어떻게 됐을까요?",
      en: "To do maintenance, the places of two PostgreSQL servers were switched. The standby was promoted first, then the apps were moved to the new primary one by one over 5 minutes, and then the old primary was shut down. What became of the orders the old primary committed in those 5 minutes?",
    },
    choices: [
      {
        ko: "옛 주 서버를 끌 때 새 주 서버로 건너갔다",
        en: "They crossed to the new primary when the old one was shut down",
      },
      {
        ko: "옛 주 서버에만 있고 새 주 서버에는 없다",
        en: "They are only on the old primary, not on the new one",
      },
      {
        ko: "승격한 뒤에는 옛 주 서버가 확정을 거절하니, 그런 주문은 없다",
        en: "There are none, because the old primary refuses commits after a promotion",
      },
      {
        ko: "두 서버에 모두 있다. 승격한 뒤에도 복제는 이어진다",
        en: "They are on both servers, because replication goes on after a promotion",
      },
    ],
    answer: 1,
    explanation: {
      ko: "승격한 서버는 더 받지 않는다. 확정을 잃지 않으려면 주 서버를 먼저 제대로 꺼서 남은 로그를 보내게 하고, 그다음에 승격한다.",
      en: "A promoted server receives nothing more. To lose no commit, shut the primary down properly first, so that it sends the rest of its log, and only then promote.",
    },
  },
];
