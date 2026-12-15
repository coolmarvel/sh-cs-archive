// 격리 수준과 이상 현상 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const ISOLATION_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL READ COMMITTED 에서 A 는 100 이다. T1 과 T2 가 모두 A 를 읽어 100 을 받은 뒤, 프로그램에서 계산한 값으로 T1 은 SET balance = 150, T2 는 SET balance = 130 을 보낸다. T2 의 UPDATE 는 기다렸다가 T1 이 확정한 뒤 끝나고, T2 도 확정한다. 최종 A 는?",
      en: "At PostgreSQL READ COMMITTED, A is 100. T1 and T2 both read A and get 100; then, with values computed in the program, T1 sends SET balance = 150 and T2 sends SET balance = 130. T2's UPDATE waits, finishes after T1 commits, and T2 commits too. What is the final A?",
    },
    choices: [
      { ko: "150", en: "150" },
      { ko: "180", en: "180" },
      { ko: "130", en: "130" },
      { ko: "T2 가 40001 오류로 실패해 150", en: "150, because T2 fails with error 40001" },
    ],
    answer: 2,
    explanation: {
      ko: "READ COMMITTED 의 UPDATE 는 상대가 확정할 때까지 기다린 뒤 고친 뒤의 행, 곧 150 이 된 행에 자기 문장을 적용한다. 문장이 SET balance = 130 이라는 고정 값이므로 130 이 되어 50 이 사라진다(갱신 손실). 180 은 SET balance = balance + 30 처럼 한 문장에서 계산했을 때의 값이고, 40001 오류는 REPEATABLE READ 이상에서 나는 일이다. 레슨의 실험에서도 130, 180, 오류가 각각 그렇게 나왔다.",
      en: "At READ COMMITTED an UPDATE waits for the other side to commit, then applies its own statement to the updated row (150). The statement is the fixed value SET balance = 130, so A becomes 130 and the 50 is lost (a lost update). 180 is what you get when the statement computes it, as in SET balance = balance + 30, and the 40001 error happens at REPEATABLE READ and above. The lesson's experiments produced 130, 180 and the error in exactly those cases.",
    },
  },
  {
    prompt: {
      ko: "스냅숏 격리로 구현된 PostgreSQL 의 REPEATABLE READ 에서 여전히 생길 수 있는 이상 현상은?",
      en: "Which anomaly can still happen at PostgreSQL's REPEATABLE READ (snapshot isolation)?",
    },
    choices: [
      { ko: "쓰기 스큐", en: "Write skew" },
      { ko: "팬텀", en: "Phantom" },
      { ko: "반복 불가능한 읽기", en: "Non-repeatable read" },
      { ko: "더티 읽기", en: "Dirty read" },
    ],
    answer: 0,
    explanation: {
      ko: "REPEATABLE READ 는 트랜잭션의 첫 문장 시점 스냅숏을 끝까지 읽으므로 더티 읽기, 반복 불가능한 읽기, 팬텀이 모두 생기지 않는다(표준은 이 수준에서 팬텀을 허용하지만 PostgreSQL 은 막는다). 하지만 두 트랜잭션이 같은 데이터를 읽고 서로 다른 행을 고치는 쓰기 스큐는 막지 못한다. 당직 의사 두 명이 동시에 빠져 0 명이 된 예가 그것이고, SERIALIZABLE 로 올리면 한쪽이 40001 로 실패한다.",
      en: "REPEATABLE READ reads the snapshot of the transaction's first statement until the end, so dirty reads, non-repeatable reads and phantoms do not occur (the standard allows phantoms at this level, but PostgreSQL prevents them). It does not stop write skew, where two transactions read the same data and change different rows. The two on-call doctors who both left, leaving nobody, is that case; at SERIALIZABLE one of them fails with 40001.",
    },
  },
  {
    prompt: {
      ko: "MySQL InnoDB REPEATABLE READ 트랜잭션에서 일반 SELECT 로 A 를 읽어 100 을 받았다. 그 뒤 다른 세션이 A 를 150 으로 고치고 확정했다. 같은 트랜잭션에서 SELECT balance FROM accounts WHERE id = 'A' FOR SHARE 를 보내면?",
      en: "In a MySQL InnoDB REPEATABLE READ transaction, a plain SELECT read A as 100. Another session then changed A to 150 and committed. What does SELECT balance FROM accounts WHERE id = 'A' FOR SHARE return in the same transaction?",
    },
    choices: [
      { ko: "100: 스냅숏을 읽는다", en: "100: it reads the snapshot" },
      {
        ko: "150: 가장 최근에 확정된 값을 읽고 잠근다",
        en: "150: it reads and locks the latest committed value",
      },
      { ko: "40001 오류", en: "Error 40001" },
      {
        ko: "상대가 확정했는데도 계속 기다린다",
        en: "It keeps waiting even though the other side committed",
      },
    ],
    answer: 1,
    explanation: {
      ko: "InnoDB 의 일반 SELECT 는 첫 읽기가 만든 스냅숏을 읽는 일관된 읽기지만, FOR SHARE 와 FOR UPDATE 는 잠그는 읽기라 가장 최근에 확정된 값을 읽는다. 그래서 한 트랜잭션 안에서 100 과 150 이 함께 보였다. MySQL 문서가 REPEATABLE READ 트랜잭션에서 잠그는 문장과 잠그지 않는 SELECT 를 섞지 말라고 권하는 이유다. 같은 원리로 InnoDB 의 UPDATE 도 최근 값에 동작해, 읽고 계산해 쓰는 갱신 손실이 REPEATABLE READ 에서도 오류 없이 생긴다.",
      en: "A plain InnoDB SELECT is a consistent read of the snapshot established by the first read, but FOR SHARE and FOR UPDATE are locking reads that read the latest committed value. So 100 and 150 both appeared within one transaction. That is why the MySQL manual advises against mixing locking statements and non-locking SELECTs in a REPEATABLE READ transaction. By the same rule an InnoDB UPDATE acts on the latest value, so a read-compute-write lost update happens without an error even at REPEATABLE READ.",
    },
  },
  {
    prompt: {
      ko: 'PostgreSQL SERIALIZABLE 트랜잭션이 "could not serialize access due to read/write dependencies among transactions" 오류로 실패했다. 알맞은 처리는?',
      en: 'A PostgreSQL SERIALIZABLE transaction failed with the error "could not serialize access due to read/write dependencies among transactions". What is the right way to handle it?',
    },
    choices: [
      { ko: "실패한 문장 하나만 다시 보낸다", en: "Resend only the statement that failed" },
      {
        ko: "같은 트랜잭션에서 COMMIT 을 한 번 더 보낸다",
        en: "Send COMMIT once more in the same transaction",
      },
      {
        ko: "수준을 READ COMMITTED 로 낮춰 남은 문장을 이어 간다",
        en: "Lower the level to READ COMMITTED and carry on with the remaining statements",
      },
      {
        ko: "되돌린 뒤 처음 읽기부터 트랜잭션 전체를 다시 하고, 실패한 시도에서 읽은 값은 버린다",
        en: "Roll back and redo the whole transaction from its first read, discarding values read in the failed attempt",
      },
    ],
    answer: 3,
    explanation: {
      ko: "실패한 트랜잭션은 이미 취소된 상태라 이후 문장은 25P02 로 거절되고, COMMIT 을 보내면 ROLLBACK 이 돌아온다. PostgreSQL 문서는 어떤 SQL 을 보낼지 정하는 프로그램 논리까지 포함해 트랜잭션 전체를 다시 하라고 하고, 그래서 자동으로 다시 해 주지 않는다고 설명한다. 실패한 시도에서 읽은 값은 믿으면 안 된다. 예를 들어 당직 인원 2 가 그렇다. 다시 하면 새 스냅숏에서 인원이 1 로 보였다. 수준은 트랜잭션의 첫 질의 뒤에는 바꿀 수 없다.",
      en: "The failed transaction is already aborted, so later statements are refused with 25P02, and sending COMMIT gets ROLLBACK back. The PostgreSQL documentation says to redo the whole transaction, including the program logic that decides which SQL to send, which is why it offers no automatic retry. Values read in the failed attempt (such as the on-call count of 2) must not be trusted; on the retry the new snapshot showed a count of 1. The level cannot be changed after the first query of a transaction anyway.",
    },
  },
  {
    prompt: {
      ko: "JDBC 다시 하기 반복문에서 e.getSQLState() 가 어떤 값일 때 다시 하는 것이 PostgreSQL 문서가 말하는 기본인가? (직렬화 실패)",
      en: "In a JDBC retry loop, which e.getSQLState() value is the basic one the PostgreSQL documentation says to retry? (serialization failure)",
    },
    choices: [
      { ko: "40P01", en: "40P01" },
      { ko: "40001", en: "40001" },
      { ko: "23505", en: "23505" },
      { ko: "25P02", en: "25P02" },
    ],
    answer: 1,
    explanation: {
      ko: "직렬화 실패는 문구가 상황마다 달라도 SQLSTATE 는 언제나 40001 이다(serialization_failure). 40P01 은 교착 상태로, 문서는 이것도 다시 해 볼 만하다고 적는다. 23505 는 고유 키 위반으로, 동시에 같은 키를 고른 경우라면 다시 할 수 있지만 영구적인 오류일 수도 있어 더 조심하라고 한다. 25P02 는 이미 실패한 트랜잭션에 문장을 보냈다는 뜻이라 원인이 아니라 결과다. MySQL 의 교착 상태 오류 1213 도 SQLSTATE 가 40001 이었다.",
      en: "A serialization failure always carries SQLSTATE 40001 (serialization_failure), whatever its message text. 40P01 is a deadlock, which the documentation says may be worth retrying too. 23505 is a unique-key violation: retryable when two sessions picked the same new key, but it may be a persistent error, so more care is needed. 25P02 means a statement was sent to an already failed transaction, a consequence rather than a cause. MySQL's deadlock error 1213 also carried SQLSTATE 40001.",
    },
  },
  {
    prompt: {
      ko: "Berenson 외의 1995년 논문이 정리한 스냅숏 격리에 대한 설명으로 옳은 것은?",
      en: "Which statement about snapshot isolation matches the 1995 paper by Berenson et al.?",
    },
    choices: [
      { ko: "직렬화 가능하다", en: "It is serializable" },
      { ko: "READ COMMITTED 보다 약하다", en: "It is weaker than READ COMMITTED" },
      {
        ko: "좁은 뜻의 팬텀은 없지만 쓰기 스큐는 생긴다",
        en: "It has no phantoms in the strict sense, but write skew can happen",
      },
      { ko: "더티 읽기를 허용한다", en: "It allows dirty reads" },
    ],
    answer: 2,
    explanation: {
      ko: "스냅숏 격리는 시작 시점의 확정된 스냅숏을 읽고 같은 항목을 먼저 확정한 쪽이 이기므로 더티 쓰기와 더티 읽기, 그리고 READ COMMITTED 에서 생기는 읽기 스큐를 막는다. 그래서 READ COMMITTED 보다 강하다(Remark 8). 같은 조건을 다시 읽어도 스냅숏이 같아 좁은 뜻의 팬텀도 없다. 하지만 서로 다른 항목을 쓰는 쓰기 스큐는 생기므로(예: x + y 가 양수여야 하는데 둘 다 -40) 직렬화 가능하지 않고, 잠금 방식 REPEATABLE READ 와는 서로 비교할 수 없다(Remark 9).",
      en: "Snapshot isolation reads the committed snapshot as of its start and lets the first committer of an item win, so it prevents dirty writes, dirty reads and the read skew that READ COMMITTED allows; it is stronger than READ COMMITTED (Remark 8). Rereading a condition uses the same snapshot, so there are no phantoms in the strict sense either. But write skew, where the two transactions write different items (x + y must stay positive, yet both end at -40), can happen, so it is not serializable, and it is incomparable with locking REPEATABLE READ (Remark 9).",
    },
  },
];
