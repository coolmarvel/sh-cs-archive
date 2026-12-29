// "질의 충돌" 확인 퀴즈. 근거는 레슨 본문과 같은 출처(DB-008)
import type { QuizQuestion } from "@/lib/quiz";

export const STANDBY_QUERY_CONFLICTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL 대기 서버의 max_standby_streaming_delay 는 30초입니다. 어떤 질의가 25초 전에 받은 청소 기록을 막다가 방금 끝났습니다. 바로 뒤의 청소 기록도 그때 함께 받은 것이고, 지금 도는 다른 질의와 부딪칩니다. 이 질의는 앞으로 얼마쯤 더 돌 수 있을까요?",
      en: "On a PostgreSQL standby, max_standby_streaming_delay is 30 seconds. A query has just ended after holding up a cleanup record that was received 25 seconds ago. The next cleanup record was received at the same time, and it clashes with another running query. About how much longer can that query run?",
    },
    choices: [
      { ko: "30초쯤", en: "About 30 seconds" },
      { ko: "5초쯤", en: "About 5 seconds" },
      { ko: "바로 취소된다", en: "It is canceled at once" },
      { ko: "끝날 때까지 돈다", en: "Until it is done" },
    ],
    answer: 1,
    explanation: {
      ko: "한도는 질의마다 새로 세지 않고 로그를 받은 때부터 센다. 30초 가운데 25초를 앞의 질의가 이미 썼다.",
      en: "The limit is not counted anew for each query but from when the log was received. The first query has already used 25 of the 30 seconds.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 보고서용 대기 서버에서 hot_standby_feedback 을 켜고, 날마다 8시간 걸리는 질의를 돌립니다. 주 서버에는 줄을 쉬지 않고 고치는 표가 있습니다. 주 서버에서 무엇이 늘어날까요?",
      en: "On a PostgreSQL standby for reports, hot_standby_feedback is on, and every day a query runs for 8 hours. The primary has a table whose rows are changed all the time. What grows on the primary?",
    },
    choices: [
      {
        ko: "대기 서버의 답을 기다리느라 확정 하나에 걸리는 시간",
        en: "The time for one commit, because it waits for the standby",
      },
      {
        ko: "대기 서버의 질의가 잡은 줄 잠금",
        en: "The row locks taken by the query on the standby",
      },
      {
        ko: "VACUUM 이 치우지 못한 옛 버전",
        en: "Old versions that VACUUM cannot clear",
      },
      {
        ko: "취소된 질의의 수",
        en: "The number of canceled queries",
      },
    ],
    answer: 2,
    explanation: {
      ko: "그 질의가 볼 만한 옛 버전을 주 서버가 8시간 동안 남겨 둔다. 확정을 기다리게 하거나 잠금을 잡지는 않는다.",
      en: "For 8 hours the primary keeps the old versions that the query might look at. It does not make commits wait and takes no locks.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 대기 서버에서 hot_standby_feedback 을 켜 두었는데도, 밤마다 같은 시각에 긴 보고서가 'conflict with recovery' 로 취소됩니다. pg_stat_database_conflicts 에서는 confl_lock 만 늘었습니다. 무엇을 의심해야 할까요?",
      en: "hot_standby_feedback is on at a PostgreSQL standby, and still a long report is canceled at the same time every night with 'conflict with recovery'. In pg_stat_database_conflicts only confl_lock has gone up. What should you suspect?",
    },
    choices: [
      {
        ko: "그 시각에 주 서버에서 도는, 표를 비우거나 모양을 바꾸는 작업",
        en: "A job on the primary at that time that empties a table or changes its shape",
      },
      {
        ko: "그 시각에 주 서버에서 많은 줄을 고치는 작업",
        en: "A job that updates many rows on the primary at that time",
      },
      {
        ko: "그 시각에 주 서버에서 많은 줄을 넣는 작업",
        en: "A job that inserts many rows on the primary at that time",
      },
      {
        ko: "그 시각에 함께 도는 대기 서버의 다른 보고서",
        en: "Another report that runs on the standby at that time",
      },
    ],
    answer: 0,
    explanation: {
      ko: "confl_lock 은 표를 통째로 잠그는 일과 부딪쳤다는 뜻이다. 미리 알려 주기는 옛 버전을 남기게 할 뿐, 잠금은 막지 못한다. VACUUM 도 표 끝의 빈 페이지를 잘라 낼 때는 표를 잠깐 통째로 잠근다.",
      en: "confl_lock means a clash with something that locks a whole table. Feedback only makes the primary keep old versions and cannot stop a lock. VACUUM, too, locks the whole table for a moment when it cuts empty pages off its end.",
    },
  },
  {
    prompt: {
      ko: "앱이 PostgreSQL 대기 서버에서 읽다가 오류 40001 'canceling statement due to conflict with recovery' 를 받았습니다. 앱이 할 일로 알맞은 것은 무엇일까요?",
      en: "An app reading from a PostgreSQL standby gets error 40001, 'canceling statement due to conflict with recovery'. What is the right thing for the app to do?",
    },
    choices: [
      {
        ko: "대기 서버의 데이터가 망가졌으니 새로 만들라고 알린다",
        en: "Report that the standby's data is damaged and has to be rebuilt",
      },
      {
        ko: "같은 트랜잭션 안에서 그 질의만 한 번 더 보낸다",
        en: "Send just that query once more in the same transaction",
      },
      {
        ko: "주 서버에서 VACUUM 을 돌린 뒤에 다시 읽는다",
        en: "Run VACUUM on the primary and then read again",
      },
      {
        ko: "트랜잭션을 되돌리고 새 트랜잭션에서 다시 읽는다",
        en: "Roll back and read again in a new transaction",
      },
    ],
    answer: 3,
    explanation: {
      ko: "데이터는 멀쩡하고, 볼지도 모르는 옛 버전이 치워졌을 뿐이다. 오류가 난 트랜잭션은 더 쓸 수 없으니 새로 시작한다. 바로 다시 해도 된다.",
      en: "The data is fine. Only old versions that it might have needed have been cleared. A transaction that has failed cannot go on, so start a new one. You can do that right away.",
    },
  },
];
