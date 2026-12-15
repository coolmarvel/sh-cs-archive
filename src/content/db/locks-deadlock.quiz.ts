// 잠금과 교착 상태 레슨의 확인 퀴즈. 두 언어 MDX 가 함께 쓴다.
import type { QuizQuestion } from "@/lib/quiz";

export const LOCKS_DEADLOCK_QUIZ: readonly QuizQuestion[] = [
  {
    prompt: {
      ko: "PostgreSQL READ COMMITTED 에서 T1 이 SELECT balance FROM accounts WHERE id = 1 FOR UPDATE 로 100 을 읽고 아직 확정하지 않았다. 이때 T2 가 같은 행에 대해 보통 SELECT balance FROM accounts WHERE id = 1 을 보내면?",
      en: "In PostgreSQL READ COMMITTED, T1 has read 100 with SELECT balance FROM accounts WHERE id = 1 FOR UPDATE and has not committed. What happens if T2 now sends a plain SELECT balance FROM accounts WHERE id = 1 on the same row?",
    },
    choices: [
      {
        ko: "T1 이 끝날 때까지 기다린다. 행 잠금은 모든 접근을 막기 때문",
        en: "It waits until T1 finishes, because a row lock blocks every access",
      },
      {
        ko: "곧바로 100 을 받는다. 행 잠금은 같은 행을 고치거나 잠그려는 쪽만 막기 때문",
        en: "It gets 100 at once, because a row lock only blocks those that change or lock the same row",
      },
      {
        ko: "곧바로 오류 55P03 을 받는다",
        en: "It gets error 55P03 at once",
      },
      {
        ko: "deadlock_timeout(1초)만큼 기다린 뒤 100 을 받는다",
        en: "It waits for deadlock_timeout (1 second) and then gets 100",
      },
    ],
    answer: 1,
    explanation: {
      ko: "PostgreSQL 문서는 행 잠금이 데이터 조회에는 영향을 주지 않고 같은 행에 쓰거나 잠그려는 쪽만 막는다고 적는다. 보통 SELECT 는 행 잠금을 얻지 않고 MVCC 스냅숏으로 확정된 값을 읽는다. 기다리는 쪽은 같은 행에 UPDATE, DELETE, SELECT ... FOR UPDATE 같은 것을 보낸 트랜잭션이다.",
      en: "The PostgreSQL docs say row-level locks do not affect data querying and block only writers and lockers to the same row. A plain SELECT takes no row lock and reads the committed value through its MVCC snapshot. The ones that wait are transactions that send UPDATE, DELETE, SELECT ... FOR UPDATE and the like on the same row.",
    },
  },
  {
    prompt: {
      ko: "T1 이 accounts 표를 읽은 트랜잭션을 열어 둔 채 쉬고 있다. T2 가 ALTER TABLE accounts ADD COLUMN note text 를 보내 기다리기 시작했고, 그 뒤 T3 가 보통 SELECT id FROM accounts WHERE id = 1 을 보냈다. 이 글을 쓸 때 PostgreSQL 17 에서 관찰한 T3 는?",
      en: "T1 has read the accounts table and left its transaction open, idle. T2 sends ALTER TABLE accounts ADD COLUMN note text and starts waiting, and then T3 sends a plain SELECT id FROM accounts WHERE id = 1. What did T3 do when this was observed on PostgreSQL 17 while writing this lesson?",
    },
    choices: [
      {
        ko: "곧바로 결과를 받았다. 보통 SELECT 는 아무것도 기다리지 않기 때문",
        en: "It got the result at once, because a plain SELECT never waits for anything",
      },
      {
        ko: "오류 40P01 을 받았다. 세 트랜잭션이 고리를 이루기 때문",
        en: "It got error 40P01, because the three transactions form a cycle",
      },
      {
        ko: "T2 의 ALTER TABLE 이 취소되고 T3 가 먼저 돌았다",
        en: "T2's ALTER TABLE was cancelled and T3 ran first",
      },
      {
        ko: "T2 뒤에서 기다렸다. T3 의 ACCESS SHARE 는 기다리는 T2 의 ACCESS EXCLUSIVE 와 충돌하고, 충돌하는 요청은 온 순서대로 주기 때문",
        en: "It waited behind T2, because T3's ACCESS SHARE conflicts with the ACCESS EXCLUSIVE that T2 is waiting for, and conflicting requests are granted in order of arrival",
      },
    ],
    answer: 3,
    explanation: {
      ko: "문서에 따르면 ACCESS EXCLUSIVE 는 모든 모드와 충돌하고, 보통 SELECT 를 막는 것은 이 모드뿐이다. 잠금 관리자의 README 는 새 요청이 쥔 잠금뿐 아니라 기다리는 요청과도 충돌하지 않아야 곧바로 준다고 적는다. 관찰에서 pg_blocking_pids 는 T2 가 T1 에게, T3 가 T2 에게 막혔다고 보여 주었다. 고리가 없으므로 교착 상태가 아니고, T1 이 끝나자 T2, T3 순서로 풀렸다. 그래서 바쁜 표의 ALTER TABLE 앞에는 lock_timeout 을 둔다.",
      en: "Per the docs, ACCESS EXCLUSIVE conflicts with every mode and is the only mode that blocks a plain SELECT. The lock manager README says a new request is granted at once only if it conflicts with neither held locks nor waiting requests. In the observation, pg_blocking_pids showed T2 blocked by T1 and T3 blocked by T2. There is no cycle, so it is not a deadlock; when T1 finished, T2 and then T3 went through. That is why an ALTER TABLE on a busy table gets a lock_timeout in front of it.",
    },
  },
  {
    prompt: {
      ko: "여러 작업자가 jobs 표에서 state 가 ready 인 작업을 하나씩 가져가려 한다. 서로 기다리지 않고 서로 다른 행을 받으려면 어떤 문장이 맞나?",
      en: "Several workers each want to take one job whose state is ready from the jobs table. Which statement lets them get different rows without waiting for each other?",
    },
    choices: [
      {
        ko: "SELECT id FROM jobs WHERE state = 'ready' ORDER BY id LIMIT 1 FOR UPDATE",
        en: "SELECT id FROM jobs WHERE state = 'ready' ORDER BY id LIMIT 1 FOR UPDATE",
      },
      {
        ko: "SELECT id FROM jobs WHERE state = 'ready' ORDER BY id LIMIT 1 FOR UPDATE NOWAIT",
        en: "SELECT id FROM jobs WHERE state = 'ready' ORDER BY id LIMIT 1 FOR UPDATE NOWAIT",
      },
      {
        ko: "SELECT id FROM jobs WHERE state = 'ready' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED",
        en: "SELECT id FROM jobs WHERE state = 'ready' ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED",
      },
      {
        ko: "SELECT id FROM jobs WHERE state = 'ready' ORDER BY id LIMIT 1 (잠그지 않고 읽기)",
        en: "SELECT id FROM jobs WHERE state = 'ready' ORDER BY id LIMIT 1 (read without locking)",
      },
    ],
    answer: 2,
    explanation: {
      ko: "SKIP LOCKED 는 곧바로 잠글 수 없는 행을 건너뛴다. 관찰에서 T1 이 id 1 을 쥔 동안 T2 는 같은 문장으로 id 2 를 받았다. 그냥 FOR UPDATE 는 둘째 작업자가 첫 행에서 기다리고, NOWAIT 는 55P03 오류로 끝난다. 잠그지 않고 읽으면 두 작업자가 같은 작업을 받을 수 있다. 문서는 SKIP LOCKED 가 일관되지 않은 모습을 보이므로 일반 작업에는 맞지 않고, 큐 같은 표에서 여러 소비자의 경합을 피하는 데 쓴다고 적는다.",
      en: "SKIP LOCKED skips rows that cannot be locked immediately. In the observation, while T1 held id 1, T2 got id 2 from the same statement. With plain FOR UPDATE the second worker waits at the first row, and NOWAIT ends with error 55P03. Reading without a lock can hand the same job to both workers. The docs say SKIP LOCKED gives an inconsistent view, so it is not for general purpose work but for avoiding contention among multiple consumers of a queue-like table.",
    },
  },
  {
    prompt: {
      ko: "T1 은 id 1 을 고친 뒤 id 2 를, T2 는 id 2 를 고친 뒤 id 1 을 고친다. 둘이 엇갈려 서로를 기다리게 되었다. deadlock_timeout 은 기본값이다. PostgreSQL 에서 일어나는 일로 맞는 것은?",
      en: "T1 changes id 1 then id 2, and T2 changes id 2 then id 1. They interleave and end up waiting for each other. deadlock_timeout is at its default. What happens in PostgreSQL?",
    },
    choices: [
      {
        ko: "둘 다 영원히 기다린다. lock_timeout 이 0 이면 아무것도 끝나지 않기 때문",
        en: "Both wait forever, because nothing ends when lock_timeout is 0",
      },
      {
        ko: "고리가 생기는 순간 늦게 온 쪽이 곧바로 중단된다",
        en: "The later one is aborted the moment the cycle forms",
      },
      {
        ko: "1초 넘게 기다린 쪽이 교착 상태 검사를 해서 고리를 찾고, 대개 검사한 쪽 트랜잭션이 40P01 로 중단되며 다른 쪽은 이어서 나아간다",
        en: "A side that has waited over 1 second runs the deadlock check, finds the cycle, and usually the checking side's transaction is aborted with 40P01 while the other proceeds",
      },
      {
        ko: "두 트랜잭션이 모두 40P01 로 중단된다",
        en: "Both transactions are aborted with 40P01",
      },
    ],
    answer: 2,
    explanation: {
      ko: "잠금 관리자의 README 는 곧바로 잠금을 얻지 못한 프로세스가 검사 없이 잠들고, deadlock_timeout 이 지나도록 잠금을 못 받으면 검사를 돌며, 교착 상태가 있으면 대개 검사한 프로세스의 트랜잭션을 중단한다고 적는다. 관찰에서 먼저 기다린 T1 이 기다린 지 1,000 ms 에 ERROR: deadlock detected 를 받았고 T2 는 이어서 확정했다. 문서는 어느 쪽이 중단될지 예측하기 어렵고 기대면 안 된다고 하며, 자바로 네 번 돌린 결과도 진 쪽이 번갈아 바뀌었다. 바로 중단하는 것은 MySQL InnoDB 의 동작이다.",
      en: "The lock manager README says a process that cannot get a lock at once sleeps without a check, runs the check if it still has not been granted the lock after deadlock_timeout, and if a deadlock exists usually aborts the detecting process' transaction. In the observation, T1, which waited first, got ERROR: deadlock detected 1,000 ms into its wait, and T2 went on to commit. The docs say which one is aborted is difficult to predict and should not be relied upon, and in four Java runs the loser alternated. Aborting at once is what MySQL InnoDB does.",
    },
  },
  {
    prompt: {
      ko: "두 행을 함께 고치는 이체 코드에서 교착 상태를 아예 생기지 않게 하는 방법으로 PostgreSQL 문서가 가장 좋다고 하는 것은?",
      en: "For transfer code that changes two rows together, what do the PostgreSQL docs call the best way to keep deadlocks from happening at all?",
    },
    choices: [
      {
        ko: "모든 트랜잭션이 여러 객체의 잠금을 같은 순서로 얻게 한다. 예를 들어 언제나 id 가 작은 행부터 고친다",
        en: "Make every transaction acquire locks on multiple objects in a consistent order, for example always changing the row with the smaller id first",
      },
      {
        ko: "deadlock_timeout 을 0 에 가깝게 줄인다",
        en: "Lower deadlock_timeout close to 0",
      },
      {
        ko: "격리 수준을 SERIALIZABLE 로 올린다",
        en: "Raise the isolation level to SERIALIZABLE",
      },
      {
        ko: "각 UPDATE 를 자동 확정 모드로 따로 보낸다",
        en: "Send each UPDATE separately in auto-commit mode",
      },
    ],
    answer: 0,
    explanation: {
      ko: "문서는 교착 상태에 대한 가장 좋은 방어가 대개 모든 응용이 여러 객체의 잠금을 일관된 순서로 얻게 해 피하는 것이라고 적는다. 순서가 같으면 첫 행에서 기다리는 쪽은 아무 잠금도 쥐지 않아 고리가 생길 수 없다. 관찰에서도 T2 는 1,009 ms 기다렸을 뿐 오류 없이 120, 80 이 남았다. deadlock_timeout 은 검사 시점만 바꾸고, SERIALIZABLE 은 교착 상태를 없애 주지 않으며 40001 을 하나 더 다뤄야 한다. 자동 확정으로 쪼개면 이체 하나가 반만 반영될 수 있다.",
      en: "The docs say the best defense against deadlocks is generally to avoid them by being certain that all applications acquire locks on multiple objects in a consistent order. With the same order, the side waiting at the first row holds no lock, so no cycle can form. In the observation T2 only waited 1,009 ms and 120 and 80 remained with no error. deadlock_timeout only changes when the check runs, SERIALIZABLE does not remove deadlocks and adds 40001 to handle, and splitting into auto-commit can leave a transfer half applied.",
    },
  },
  {
    prompt: {
      ko: "스프링 7.1.0 의 JdbcTemplate 을 기본 설정(클래스패스 루트에 sql-error-codes.xml 없음)으로 PostgreSQL 에 붙였다. 이 글을 쓸 때 관찰한 예외 변환으로 맞는 것은?",
      en: "Spring 7.1.0's JdbcTemplate is attached to PostgreSQL with the default setup (no sql-error-codes.xml at the classpath root). Which exception translation matches what was observed while writing this lesson?",
    },
    choices: [
      {
        ko: "40P01 은 DeadlockLoserDataAccessException, 55P03 은 CannotAcquireLockException",
        en: "40P01 becomes DeadlockLoserDataAccessException and 55P03 becomes CannotAcquireLockException",
      },
      {
        ko: "둘 다 java.sql.SQLException 그대로 올라온다",
        en: "Both come up as plain java.sql.SQLException",
      },
      {
        ko: "둘 다 OptimisticLockingFailureException",
        en: "Both become OptimisticLockingFailureException",
      },
      {
        ko: "40P01 은 PessimisticLockingFailureException, 55P03(lock_timeout, NOWAIT)은 UncategorizedSQLException",
        en: "40P01 becomes PessimisticLockingFailureException, and 55P03 (lock_timeout, NOWAIT) becomes UncategorizedSQLException",
      },
    ],
    answer: 3,
    explanation: {
      ko: "스프링 6.0 부터 JdbcTemplate 의 기본 변환기는 SQLExceptionSubclassTranslator 이고, 클래스패스 루트에 사용자의 sql-error-codes.xml 이 있을 때만 오류 코드 변환기를 쓴다. PostgreSQL 드라이버의 PSQLException 은 SQLException 을 바로 이어받아 하위 클래스로 가려지지 않으므로 SQLState 분류로 넘어가고, 분류 40 은 PessimisticLockingFailureException, 분류 55 는 어느 목록에도 없어 UncategorizedSQLException 이 되었다. 사용자 파일을 두자 40P01 은 DeadlockLoserDataAccessException(6.0.3 부터 폐기 예정), 55P03 은 CannotAcquireLockException 이 되었다. 어느 경로든 교착 상태는 PessimisticLockingFailureException 의 자식이므로, 다시 하기는 그 부모나 SQLState 로 가린다.",
      en: "Since Spring 6.0 the default translator of JdbcTemplate is SQLExceptionSubclassTranslator, and the error-code translator is used only when a user-provided sql-error-codes.xml is at the classpath root. The PostgreSQL driver's PSQLException extends SQLException directly, so no subclass matches and it falls to the SQLState class check: class 40 gave PessimisticLockingFailureException, and class 55, in no list, gave UncategorizedSQLException. With a user file in place, 40P01 became DeadlockLoserDataAccessException (deprecated since 6.0.3) and 55P03 became CannotAcquireLockException. Either way a deadlock is a PessimisticLockingFailureException, so retry logic tests for that parent or for the SQLState.",
    },
  },
];
