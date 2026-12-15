// MVCC 와 스냅숏 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const MVCC_SNAPSHOTS_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "REPEATABLE READ 트랜잭션 T2 의 스냅숏은 753:753: 이다. 행 버전 하나의 xmin 은 오래전에 확정된 741, xmax 는 753 이다. 트랜잭션 753 은 T2 가 스냅숏을 찍은 뒤에 확정되었다. T2 가 이 행 버전을 읽으면?",
      en: "The snapshot of REPEATABLE READ transaction T2 is 753:753:. A row version has xmin 741, committed long ago, and xmax 753. Transaction 753 committed after T2 took its snapshot. What happens when T2 reads this row version?",
    },
    choices: [
      {
        ko: "안 보인다. 753 이 이미 확정되었으므로",
        en: "Invisible, because 753 has already committed",
      },
      {
        ko: "보인다. 753 은 스냅숏의 xmax 이상이라 아직 안 끝난 것으로 판정되므로",
        en: "Visible, because 753 is at or above the snapshot's xmax and is judged as not yet finished",
      },
      {
        ko: "안 보인다. xmax 가 0 이 아닌 버전은 언제나 안 보이므로",
        en: "Invisible, because a version with a nonzero xmax is never visible",
      },
      { ko: "40001 오류가 난다", en: "It fails with error 40001" },
    ],
    answer: 1,
    explanation: {
      ko: "스냅숏 753:753: 은 끝난 xid 가운데 가장 큰 것이 752 였다는 뜻이고, xmax 이상인 xid 는 모두 스냅숏을 찍을 때 끝나지 않은 것으로 다룬다(PostgreSQL 17 문서 표 9.83). 그래서 지운 트랜잭션 753 은 이 스냅숏에서 아직 안 끝났고, 넣은 쪽 741 은 확정이므로 버전이 보인다. 레슨의 실험에서도 T1 이 확정한 뒤 REPEATABLE READ 의 T2 는 xmax 가 753 인 옛 버전 100 을 계속 읽었다. 읽기만 하는 트랜잭션은 40001 을 받지 않는다.",
      en: "The snapshot 753:753: means the highest finished xid was 752, and every xid at or above xmax is treated as not finished when the snapshot was taken (PostgreSQL 17 docs, Table 9.83). So the deleting transaction 753 has not finished in this snapshot, and the inserter 741 committed, so the version is visible. In the lesson's experiment, too, REPEATABLE READ T2 kept reading the old version 100 with xmax 753 after T1 committed. A read-only transaction does not get 40001.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 에서 UPDATE 가 고치기 전의 행 버전에 하는 일은?",
      en: "In PostgreSQL, what does an UPDATE do to the row version it replaces?",
    },
    choices: [
      {
        ko: "제자리에서 값을 덮어쓰고 옛 값은 언두 로그에 남긴다",
        en: "Overwrites the value in place and keeps the old value in an undo log",
      },
      {
        ko: "바로 지우고 그 자리에 새 버전을 쓴다",
        en: "Removes it right away and writes the new version in its place",
      },
      {
        ko: "옛 버전의 xmin 을 자기 트랜잭션 ID 로 바꾼다",
        en: "Changes the old version's xmin to its own transaction ID",
      },
      {
        ko: "옛 버전의 xmax 에 자기 트랜잭션 ID 를 적고, 새 값으로 새 버전을 더 쓴다",
        en: "Writes its own transaction ID into the old version's xmax and writes an additional new version with the new value",
      },
    ],
    answer: 3,
    explanation: {
      ko: "UPDATE 는 옛 버전을 지우는 일과 새 버전을 넣는 일을 함께 하고, 지우기는 옛 버전의 xmax 에 자기 ID 를 적는 것이다. 옛 버전의 t_ctid 는 새 버전을 가리키고, 옛 버전은 VACUUM 이 치울 때까지 페이지에 남는다(PostgreSQL 17 문서 5.6절, 24.1.2절). 레슨의 pageinspect 출력에서 1 번 줄은 741 이 넣고 753 이 지운 옛 버전, 2 번 줄은 753 이 넣은 새 버전이었다. 제자리에서 고치고 옛 값을 언두 로그에 두는 것은 MySQL InnoDB 의 방식이다.",
      en: "An UPDATE both deletes the old version (writes xmax) and inserts a new one. The old version's t_ctid points to the new version, and the old version stays on the page until VACUUM removes it (PostgreSQL 17 docs, sections 5.6 and 24.1.2). In the lesson's pageinspect output, item 1 was the old version inserted by 741 and deleted by 753, and item 2 the new version inserted by 753. Changing in place and keeping the old value in an undo log is how MySQL InnoDB works.",
    },
  },
  {
    prompt: {
      ko: "한 세션이 REPEATABLE READ 로 SELECT 한 번을 한 뒤 트랜잭션을 연 채 놀고 있다. 그동안 다른 세션이 행을 고치고 확정한 뒤 VACUUM (VERBOSE) 명령을 돌리자 1 are dead but not yet removable 줄이 나왔다. 까닭은?",
      en: "One session ran a single SELECT at REPEATABLE READ and is sitting idle with its transaction open. Meanwhile another session updated a row, committed and ran VACUUM (VERBOSE), which reported 1 are dead but not yet removable. Why?",
    },
    choices: [
      {
        ko: "놀고 있는 세션의 스냅숏이 아직 그 옛 버전을 볼 수 있어서 청소 기준이 그 앞에 묶여 있으므로",
        en: "The idle session's snapshot could still see the old version, so the cleanup cutoff is held back before it",
      },
      { ko: "그 표의 자동 청소가 꺼져 있어서", en: "Autovacuum is disabled for that table" },
      {
        ko: "보통의 VACUUM 은 죽은 버전을 지우지 못하고 VACUUM FULL 만 지울 수 있어서",
        en: "A standard VACUUM cannot remove dead versions; only VACUUM FULL can",
      },
      {
        ko: "놀고 있는 세션이 그 행에 잠금을 쥐고 있어서",
        en: "The idle session holds a lock on that row",
      },
    ],
    answer: 0,
    explanation: {
      ko: "죽은 버전은 그것을 볼 수 있는 스냅숏이 하나도 없어야 지울 수 있다(PostgreSQL 17 문서 24.1.2절, idle_in_transaction_session_timeout 설명). 레슨의 실험에서 놀고 있는 세션은 xid 가 없었지만 pg_stat_activity 의 backend_xmin 이 759 였고, removable cutoff 도 759 였다. 그 세션이 확정하자 다음 VACUUM 은 1 removed 를 보였다. 읽기만 했으므로 행 잠금은 없고, 보통의 VACUUM 도 죽은 버전을 지운다. 자동 청소를 꺼 둔 것은 이 결과와 상관없다.",
      en: "A dead version can be removed only when no snapshot can still see it (PostgreSQL 17 docs, section 24.1.2 and the idle_in_transaction_session_timeout description). In the lesson's experiment the idle session had no xid, but its backend_xmin in pg_stat_activity was 759, and the removable cutoff was 759 too. Once that session committed, the next VACUUM reported 1 removed. It only read, so it held no row lock, and a standard VACUUM does remove dead versions. Whether autovacuum was disabled has nothing to do with this result.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 의 트랜잭션은 언제 트랜잭션 ID, 곧 xid 를 받는가?",
      en: "When does a PostgreSQL transaction receive a transaction ID (xid)?",
    },
    choices: [
      { ko: "BEGIN 을 실행할 때", en: "When BEGIN runs" },
      { ko: "첫 SELECT 를 실행할 때", en: "When its first SELECT runs" },
      { ko: "처음으로 데이터베이스에 쓸 때", en: "When it first writes to the database" },
      { ko: "COMMIT 할 때", en: "When it commits" },
    ],
    answer: 2,
    explanation: {
      ko: "PostgreSQL 17 문서 66.1절에 따르면 xid 는 트랜잭션이 처음으로 데이터베이스에 쓸 때 전역 계수기에서 차례로 받는다. 그래서 읽기만 하는 트랜잭션은 xid 없이 끝나고, xid 순서는 시작 순서가 아니라 첫 쓰기 순서다. 레슨의 실험에서도 BEGIN 과 SELECT 뒤에는 pg_current_xact_id_if_assigned() 가 NULL 이었고 첫 UPDATE 뒤에 753 이 되었다.",
      en: "According to section 66.1 of the PostgreSQL 17 docs, an xid is taken in sequence from a global counter when the transaction first writes to the database. So a read-only transaction ends without an xid, and xid order is the order of first writes, not of starts. In the lesson's experiment, too, pg_current_xact_id_if_assigned() returned NULL after BEGIN and SELECT, and 753 after the first UPDATE.",
    },
  },
  {
    prompt: {
      ko: "PostgreSQL 이 UPDATE 를 HOT 갱신으로 처리할 수 있는 조건은?",
      en: "Under what conditions can PostgreSQL perform an UPDATE as a HOT update?",
    },
    choices: [
      { ko: "표에 인덱스가 하나도 없을 때만", en: "Only when the table has no indexes at all" },
      { ko: "fillfactor 가 100 일 때만", en: "Only when fillfactor is 100" },
      {
        ko: "UPDATE 바로 뒤에 VACUUM FULL 을 돌릴 때",
        en: "When VACUUM FULL runs right after the UPDATE",
      },
      {
        ko: "인덱스가 참조하는 열을 바꾸지 않고, 옛 버전이 있는 페이지에 새 버전이 들어갈 자리가 있을 때",
        en: "When it changes no column referenced by an index and the old version's page has room for the new version",
      },
    ],
    answer: 3,
    explanation: {
      ko: "PostgreSQL 17 문서 65.7절이 드는 HOT 의 조건은 둘이다. 갱신이 인덱스가 참조하는 열을 바꾸지 않을 것(BRIN 같은 요약 인덱스는 빼고), 그리고 옛 버전의 페이지에 새 버전이 들어갈 빈자리가 있을 것. 그러면 새 인덱스 항목이 필요 없다. 문서는 fillfactor 를 낮춰 빈자리를 남기면 HOT 이 일어날 가능성이 커진다고 적는다. 레슨에서 잔액만 바꾼 갱신은 새 버전에 HEAP_ONLY_TUPLE 표시를 받았고, 기본 키를 바꾼 갱신은 HOT 이 아니었다.",
      en: "Section 65.7 of the PostgreSQL 17 docs gives two conditions for HOT: the update must not modify any column referenced by an index (summarizing indexes such as BRIN excepted), and the old version's page must have free space for the new version. Then no new index entry is needed. The docs say lowering fillfactor to leave free space makes HOT more likely. In the lesson, the update that changed only the balance became HEAP_ONLY_TUPLE, and the update that changed the primary key was not HOT.",
    },
  },
  {
    prompt: {
      ko: "xid 가 한 바퀴 돌아 옛 행이 미래의 것처럼 보이는 일을 막으려고 VACUUM 이 하는 일은?",
      en: "What does VACUUM do to keep old rows from looking like they are in the future after the xid counter wraps around?",
    },
    choices: [
      { ko: "xid 계수기를 0 으로 되돌린다", en: "Resets the xid counter to 0" },
      {
        ko: "충분히 오래된 행 버전을 얼려, 어떤 xid 보다도 과거의 것으로 다루게 표시한다",
        en: "Freezes old enough row versions, marking them to be treated as older than every xid",
      },
      {
        ko: "20억 트랜잭션보다 오래된 행을 지운다",
        en: "Deletes rows older than two billion transactions",
      },
      {
        ko: "디스크의 xid 를 64비트로 바꿔 쓴다",
        en: "Rewrites the xids on disk as 64-bit values",
      },
    ],
    answer: 1,
    explanation: {
      ko: "xid 는 2^32 를 법으로 비교하므로 20억 트랜잭션이 지나면 옛 xid 가 미래의 것으로 보인다. VACUUM 은 충분히 오래된 버전을 얼려 어떤 보통 xid 보다도 오래된 것으로 다루게 하고, 9.4 판부터는 xmin 을 그대로 둔 채 표시 비트만 켠다(PostgreSQL 17 문서 24.1.5절). 레슨의 실험에서도 VACUUM (FREEZE) 뒤 xmin 은 758, 759 그대로였고 HEAP_XMIN_FROZEN 이 붙었다. 64비트 xid8 은 함수가 돌려주는 값이고, 행 머리에는 32비트 xid 가 들어간다.",
      en: "xids are compared modulo 2^32, so after two billion transactions an old xid looks like the future. VACUUM freezes versions that are old enough so they are treated as older than any normal xid, and since version 9.4 it leaves xmin as it is and only sets a flag bit (PostgreSQL 17 docs, section 24.1.5). In the lesson's experiment, after VACUUM (FREEZE) the xmin values were still 758 and 759, with HEAP_XMIN_FROZEN set. The 64-bit xid8 is what the functions return; row headers hold 32-bit xids.",
    },
  },
];
