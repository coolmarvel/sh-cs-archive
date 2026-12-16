// 복제와 WAL 보내기 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const REPLICATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "비동기 대기 서버에서 다시 하기를 잠시 멈추고 주 서버에서 balance 를 100 에서 150 으로 바꿔 커밋했다. 주 서버의 pg_stat_replication 은 sent, write, flush 가 0/0304EA50, replay 가 0/0304E970 이었다. 이때 대기 서버에서 읽은 balance 와 그 까닭으로 맞는 것은?",
      en: "With replay paused on an async standby, balance is changed from 100 to 150 on the primary and committed. pg_stat_replication on the primary shows sent, write and flush at 0/0304EA50 and replay at 0/0304E970. What does a read on the standby return, and why?",
    },
    choices: [
      {
        ko: "150. 대기 서버가 WAL 을 디스크에 내렸으니 질의에도 보인다",
        en: "150. The standby has flushed the WAL, so queries see it",
      },
      {
        ko: "읽기가 replay 를 기다렸다가 150 을 돌려준다",
        en: "The read waits for replay and then returns 150",
      },
      {
        ko: "100. COMMIT 기록을 받아 내렸지만 아직 다시 하지 않아 질의에 보이지 않는다",
        en: "100. The COMMIT record is received and flushed but not yet replayed, so queries do not see it",
      },
      {
        ko: "오류. 다시 하기를 멈춘 대기 서버는 읽기를 받지 않는다",
        en: "An error. A standby with paused replay does not accept reads",
      },
    ],
    answer: 2,
    explanation: {
      ko: "대기 서버의 질의는 startup 프로세스가 다시 한 데까지만 봅니다. 실험에서 받은 위치와 내린 위치는 0/0304EA50 이었지만 replay 는 0/0304E970 에 머물러 224바이트가 밀렸고, 대기 서버의 SELECT 는 100 을 돌려줬습니다. 다시 하기를 풀자 150 이 보였습니다. 질의는 기다리지 않고 그 순간 다시 한 상태를 읽습니다.",
      en: "Queries on a standby see only what the startup process has replayed. In the lab the received and flushed positions were 0/0304EA50 while replay stayed at 0/0304E970, 224 bytes behind, and the standby's SELECT returned 100. After replay resumed, 150 appeared. The query does not wait; it reads whatever has been replayed at that moment.",
    },
  },
  {
    prompt: {
      ko: "synchronous_standby_names = 'standby1' 이고, 대기 서버에는 recovery_min_apply_delay = 100ms 가 걸려 있다. 자바 앱이 주 서버에 커밋한 직후 대기 서버에서 같은 행을 읽을 때, 방금 쓴 값을 늘 보게 해 주는 synchronous_commit 단계는?",
      en: "synchronous_standby_names = 'standby1', and the standby has recovery_min_apply_delay = 100ms. A Java app commits on the primary and immediately reads the same row on the standby. Which synchronous_commit level makes it always see the value it just wrote?",
    },
    choices: [
      { ko: "local", en: "local" },
      { ko: "remote_write", en: "remote_write" },
      { ko: "on (기본값)", en: "on (the default)" },
      { ko: "remote_apply", en: "remote_apply" },
    ],
    answer: 3,
    explanation: {
      ko: "remote_apply 는 동기 대기 서버가 커밋 기록을 다시 해 질의에 보이게 됐다고 답할 때까지 기다립니다. on 은 대기 서버의 디스크에 내려간 것까지만 기다립니다. 실험에서 on 은 200번 모두 옛 값을 읽었고 커밋 하나에 2.260ms, remote_apply 는 한 번도 놓치지 않았지만 커밋 하나에 101.263ms 가 걸렸습니다. 늦춘 적용 시간이 그대로 커밋 시간이 됩니다.",
      en: "remote_apply waits until the synchronous standby reports that it has replayed the commit record and made it visible to queries. on waits only until it is flushed to the standby's disk. In the lab, on read the old value in all 200 tries at 2.260ms per commit, while remote_apply never missed but took 101.263ms per commit. The delayed apply time becomes commit time.",
    },
  },
  {
    prompt: {
      ko: "하나뿐인 동기 대기 서버가 멈춘 뒤 커밋이 SyncRep 에서 기다리고 있다. 운영자가 pg_cancel_backend 로 그 기다림을 취소했다. 맞는 것은?",
      en: "The only synchronous standby has stopped, and a commit is waiting on SyncRep. An operator cancels that wait with pg_cancel_backend. Which is true?",
    },
    choices: [
      {
        ko: "트랜잭션은 이미 주 서버에서 커밋됐다. 세션은 WARNING 을 받고, 이제 다른 세션도 바뀐 값을 본다",
        en: "The transaction is already committed on the primary. The session gets a WARNING, and other sessions now see the new value",
      },
      {
        ko: "트랜잭션이 되돌려지고 세션은 ERROR 를 받는다",
        en: "The transaction is rolled back and the session gets an ERROR",
      },
      {
        ko: "트랜잭션은 대기 서버가 돌아올 때까지 보이지 않는 채로 남는다",
        en: "The transaction stays invisible until the standby comes back",
      },
      {
        ko: "주 서버가 비동기 복제로 바꾸고 이후 커밋은 기다리지 않는다",
        en: "The primary switches to asynchronous replication and later commits stop waiting",
      },
    ],
    answer: 0,
    explanation: {
      ko: '실험의 세션은 "canceling wait for synchronous replication due to user request" 경고와 "The transaction has already committed locally, but might not have been replicated to the standby." 를 받고 오류 없이 끝났고, 기다리는 동안 154 를 보던 다른 세션은 취소 뒤 999 를 봤습니다. PostgreSQL 은 시간이 지났다고 비동기로 바꾸지 않습니다. 기다림이 시간 초과로 비동기로 돌아가는 것은 MySQL 반동기 복제의 동작입니다.',
      en: 'In the lab the session got the warning "canceling wait for synchronous replication due to user request" with "The transaction has already committed locally, but might not have been replicated to the standby." and finished without an error, and another session that saw 154 during the wait saw 999 after the cancel. PostgreSQL does not fall back to asynchronous on a timeout; reverting to async on timeout is how MySQL semisynchronous replication behaves.',
    },
  },
  {
    prompt: {
      ko: "복제 슬롯 standby1 을 쓰는 대기 서버를 멈춘 채 주 서버에서 300만 행 표를 만들었다. max_slot_wal_keep_size 는 기본값이다. 주 서버의 WAL 은 어떻게 되나?",
      en: "With the standby that uses slot standby1 stopped, a 3,000,000-row table is created on the primary. max_slot_wal_keep_size is at its default. What happens to the primary's WAL?",
    },
    choices: [
      {
        ko: "체크포인트가 지나면 지워지고, 대기 서버는 다시 기본 백업을 받아야 한다",
        en: "It is removed after a checkpoint, and the standby needs a new base backup",
      },
      {
        ko: "슬롯의 restart_lsn 뒤의 WAL 이 남는다. 기본값 -1 은 한도가 없어 오래 두면 pg_wal 이 가득 찰 수 있다",
        en: "WAL after the slot's restart_lsn is kept. The default -1 means no limit, so left long enough it can fill pg_wal",
      },
      {
        ko: "wal_keep_size 만큼만 남고 나머지는 지워진다",
        en: "Only wal_keep_size worth is kept and the rest is removed",
      },
      {
        ko: "주 서버가 쓰기를 멈추고 대기 서버를 기다린다",
        en: "The primary stops accepting writes and waits for the standby",
      },
    ],
    answer: 1,
    explanation: {
      ko: "슬롯은 대기 서버가 받을 때까지 WAL 세그먼트를 지우지 못하게 합니다. 실험에서 restart_lsn 은 0/03004948 에 머물렀고 WAL 은 0/1FB42B40 까지 늘어 459 MB 를 붙잡았습니다(wal_status reserved). 다시 켠 대기 서버는 그 WAL 로 따라잡았습니다. 문서는 슬롯이 pg_wal 의 공간을 채울 만큼 WAL 을 남길 수 있다고 경고하고, max_slot_wal_keep_size 로 상한을 둘 수 있다고 적습니다.",
      en: "A slot keeps WAL segments from being removed until the standby has received them. In the lab restart_lsn stayed at 0/03004948 while WAL grew to 0/1FB42B40, holding 459 MB (wal_status reserved), and the restarted standby caught up from that WAL. The documentation warns that slots can retain so much WAL that pg_wal fills up, and max_slot_wal_keep_size can cap it.",
    },
  },
  {
    prompt: {
      ko: "대기 서버에서 REPEATABLE READ 트랜잭션이 오래 읽는 동안, 주 서버에서 그 표의 행을 지우고 VACUUM 했다(max_standby_streaming_delay = 2s, hot_standby_feedback = off). 대기 서버의 다음 문장은?",
      en: "While a REPEATABLE READ transaction on the standby reads for a long time, rows of that table are deleted and VACUUMed on the primary (max_standby_streaming_delay = 2s, hot_standby_feedback = off). What happens to the standby's next statement?",
    },
    choices: [
      {
        ko: "주 서버의 VACUUM 이 대기 서버의 트랜잭션이 끝나기를 기다린다",
        en: "The VACUUM on the primary waits for the standby transaction to end",
      },
      {
        ko: "지운 행이 사라진 결과를 조용히 돌려준다",
        en: "It silently returns results without the deleted rows",
      },
      {
        ko: "25006 read-only 오류로 끝난다",
        en: "It fails with a 25006 read-only error",
      },
      {
        ko: 'SQLSTATE 40001 "canceling statement due to conflict with recovery" 로 취소된다. 다시 시도하면 된다',
        en: 'It is canceled with SQLSTATE 40001 "canceling statement due to conflict with recovery", and can be retried',
      },
    ],
    answer: 3,
    explanation: {
      ko: '주 서버는 대기 서버의 질의를 모르므로 기다리지 않고 행을 치웁니다. 대기 서버는 그 정리 기록을 다시 하려다 정해진 시간을 넘기면 질의를 취소합니다. 실험에서 오류는 40001 이었고 DETAIL 은 "User query might have needed to see row versions that must be removed." 였으며 pg_stat_database_conflicts 의 confl_snapshot 이 1 이 됐습니다. hot_standby_feedback 을 켜자 VACUUM 은 500개를 "dead but not yet removable" 로 남겼고 질의는 끝까지 돌았습니다. 그 대가는 주 서버의 표 부풂입니다.',
      en: 'The primary does not know about standby queries, so it cleans up without waiting. When replaying that cleanup record takes longer than the limit, the standby cancels the query. In the lab the error was 40001 with DETAIL "User query might have needed to see row versions that must be removed." and confl_snapshot in pg_stat_database_conflicts became 1. With hot_standby_feedback on, VACUUM left 500 rows "dead but not yet removable" and the query ran to the end; the cost is bloat on the primary.',
    },
  },
  {
    prompt: {
      ko: "비동기 복제에서 주 서버가 죽어 대기 서버를 pg_promote() 로 올렸다. 옛 주 서버에는 대기 서버가 받지 못한 커밋이 하나 있다. 옛 주 서버를 standby.signal 과 primary_conninfo 로 새 주 서버에 붙이면?",
      en: "With async replication the primary dies and the standby is promoted with pg_promote(). The old primary has one commit the standby never received. What happens if the old primary is attached to the new one with standby.signal and primary_conninfo?",
    },
    choices: [
      {
        ko: '타임라인 1 을 갈라진 자리까지만 받고 "new timeline 2 forked off current database system timeline 1 before current recovery point" 를 남기며 따라가지 못한다. pg_rewind 나 새 기본 백업이 필요하다',
        en: 'It receives timeline 1 only up to the fork point, logs "new timeline 2 forked off current database system timeline 1 before current recovery point" and cannot follow. It needs pg_rewind or a new base backup',
      },
      {
        ko: "남은 커밋을 새 주 서버로 보내 두 쪽이 합쳐진다",
        en: "It sends its extra commit to the new primary and the two merge",
      },
      {
        ko: "남은 커밋을 스스로 되돌리고 타임라인 2 를 따라간다",
        en: "It rolls back its extra commit by itself and follows timeline 2",
      },
      {
        ko: "타임라인 번호가 같아 아무 문제 없이 붙는다",
        en: "The timeline numbers match, so it attaches without trouble",
      },
    ],
    answer: 0,
    explanation: {
      ko: '승격한 서버는 0/030049B8 에서 타임라인 2 를 시작하고 00000002.history 에 "1  0/030049B8  no recovery target specified" 를 적었습니다. 옛 주 서버는 그 뒤까지 자기 WAL 을 다시 한 상태라 "End of WAL reached on timeline 1 at 0/030049B8." 에서 멈췄고 id 11 을 그대로 가졌습니다. 문서는 pg_rewind 를 장애 조치 뒤 옛 주 서버를 새 주 서버의 대기 서버로 되살리는 도구로 소개합니다.',
      en: 'The promoted server started timeline 2 at 0/030049B8 and wrote "1  0/030049B8  no recovery target specified" to 00000002.history. The old primary had already replayed its own WAL past that point, so it stopped at "End of WAL reached on timeline 1 at 0/030049B8." and kept id 11. The documentation presents pg_rewind as the tool for bringing an old primary back as a standby of the new primary after failover.',
    },
  },
];
