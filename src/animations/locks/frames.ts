// 잠금과 교착 상태 장면 (DB-006). 트랜잭션 T1, T2 와 accounts 표의 행 id 1, 2 뿐인 작은 잠금 관리자를
// 정해진 순서표대로 실제로 돌린다. 행 잠금 네 가지의 충돌표는 PostgreSQL 문서 표 13.3 을 그대로 따른다.
// - 기다리기: 두 트랜잭션이 같은 행을 SELECT ... FOR UPDATE 로 읽는다. 나중 쪽은 앞쪽이 확정할 때까지 기다렸다가
//   확정된 값을 받는다.
// - 교착 상태: 두 행을 반대 순서로 고친다. 대기 그래프에 고리가 생기고, 먼저 기다린 쪽이 deadlock_timeout(1초) 뒤에
//   검사를 해서 고리를 찾고 제 트랜잭션을 40P01 로 중단한다.
// - 같은 순서: 두 트랜잭션 모두 id 가 작은 행부터 고친다. 나중 쪽은 첫 행에서 기다릴 뿐 고리가 생기지 않는다.
// 자바로 치면 synchronized 블록 둘을 반대 순서로 잡는 두 스레드와, 그것을 지켜보다 한쪽을 깨우는 감시자를
// 한 걸음씩 멈춰 보는 것.
import type { Frame } from "@/lib/player/player";
import type { Locale } from "@/lib/i18n/config";

export type LocksScenario = "wait" | "deadlock" | "ordered";
export const SCENARIOS: readonly LocksScenario[] = ["wait", "deadlock", "ordered"];

export const SCENARIO_LABELS: Record<Locale, Record<LocksScenario, string>> = {
  ko: { wait: "기다리기", deadlock: "교착 상태", ordered: "같은 순서" },
  en: { wait: "Waiting", deadlock: "Deadlock", ordered: "Same order" },
};

export type TxName = "T1" | "T2";
export const TXS: readonly TxName[] = ["T1", "T2"];

/** 행 잠금의 네 가지 세기 (약한 것부터) */
export type RowLockMode = "FOR KEY SHARE" | "FOR SHARE" | "FOR NO KEY UPDATE" | "FOR UPDATE";
export const ROW_LOCK_MODES: readonly RowLockMode[] = [
  "FOR KEY SHARE",
  "FOR SHARE",
  "FOR NO KEY UPDATE",
  "FOR UPDATE",
];

/** 표 13.3: 요청한 잠금이 지금 쥔 잠금과 충돌하는가 */
const CONFLICTS: Record<RowLockMode, readonly RowLockMode[]> = {
  "FOR KEY SHARE": ["FOR UPDATE"],
  "FOR SHARE": ["FOR NO KEY UPDATE", "FOR UPDATE"],
  "FOR NO KEY UPDATE": ["FOR SHARE", "FOR NO KEY UPDATE", "FOR UPDATE"],
  "FOR UPDATE": ["FOR KEY SHARE", "FOR SHARE", "FOR NO KEY UPDATE", "FOR UPDATE"],
};
export const conflicts = (requested: RowLockMode, held: RowLockMode) =>
  CONFLICTS[requested].includes(held);

/** 기다린 지 이만큼(초) 지나면 교착 상태 검사를 한다 (PostgreSQL 기본값 1s) */
export const DEADLOCK_TIMEOUT = 1;

type Stmt =
  | { kind: "begin" }
  | { kind: "lock"; row: number; mode: RowLockMode }
  | { kind: "update"; row: number; delta: number }
  | { kind: "commit" };

const BEGIN: Stmt = { kind: "begin" };
const COMMIT: Stmt = { kind: "commit" };
const forUpdate = (row: number): Stmt => ({
  kind: "lock",
  row,
  mode: "FOR UPDATE",
});
const update = (row: number, delta: number): Stmt => ({
  kind: "update",
  row,
  delta,
});

const PROGRAM: Record<LocksScenario, Record<TxName, readonly Stmt[]>> = {
  wait: {
    T1: [BEGIN, forUpdate(1), update(1, 50), COMMIT],
    T2: [BEGIN, forUpdate(1), update(1, 30), COMMIT],
  },
  deadlock: {
    T1: [BEGIN, update(1, -30), update(2, 30), COMMIT],
    T2: [BEGIN, update(2, -50), update(1, 50), COMMIT],
  },
  ordered: {
    T1: [BEGIN, update(1, -30), update(2, 30), COMMIT],
    T2: [BEGIN, update(1, 50), update(2, -50), COMMIT],
  },
};

function sql(s: Stmt): string {
  switch (s.kind) {
    case "begin":
      return "BEGIN;";
    case "commit":
      return "COMMIT;";
    case "lock":
      return `SELECT balance FROM accounts WHERE id = ${s.row} ${s.mode};`;
    case "update":
      return `UPDATE accounts SET balance = balance ${s.delta < 0 ? "-" : "+"} ${Math.abs(s.delta)} WHERE id = ${s.row};`;
  }
}

/** 트랜잭션마다 보낼 SQL (줄 번호는 1부터) */
export const CODE: Record<LocksScenario, Record<TxName, readonly string[]>> = {
  wait: { T1: PROGRAM.wait.T1.map(sql), T2: PROGRAM.wait.T2.map(sql) },
  deadlock: {
    T1: PROGRAM.deadlock.T1.map(sql),
    T2: PROGRAM.deadlock.T2.map(sql),
  },
  ordered: { T1: PROGRAM.ordered.T1.map(sql), T2: PROGRAM.ordered.T2.map(sql) },
};

/** 장면에 그리는 짧은 줄 (CODE 와 줄마다 대응). "UPDATE id=1 -30" 은 id 1 의 잔액에서 30 빼기 */
function short(s: Stmt): string {
  switch (s.kind) {
    case "begin":
      return "BEGIN";
    case "commit":
      return "COMMIT";
    case "lock":
      return `SELECT id=${s.row} ${s.mode}`;
    case "update":
      return `UPDATE id=${s.row} ${s.delta < 0 ? "-" : "+"}${Math.abs(s.delta)}`;
  }
}

export const CODE_SHORT: Record<LocksScenario, Record<TxName, readonly string[]>> = {
  wait: { T1: PROGRAM.wait.T1.map(short), T2: PROGRAM.wait.T2.map(short) },
  deadlock: {
    T1: PROGRAM.deadlock.T1.map(short),
    T2: PROGRAM.deadlock.T2.map(short),
  },
  ordered: {
    T1: PROGRAM.ordered.T1.map(short),
    T2: PROGRAM.ordered.T2.map(short),
  },
};

type Step = { tx: TxName; at: number } | { check: TxName; at: number };
const run = (tx: TxName, at: number): Step => ({ tx, at });
const check = (tx: TxName, at: number): Step => ({ check: tx, at });

/** 시나리오마다 순서표: 누가(또는 누구의 교착 검사가) 몇 초에 움직이나 */
export const SCHEDULE: Record<LocksScenario, readonly Step[]> = {
  wait: [
    run("T1", 0),
    run("T1", 0),
    run("T2", 1),
    run("T2", 1),
    run("T1", 1.5),
    check("T2", 2),
    run("T1", 3),
    run("T2", 3),
    run("T2", 3),
  ],
  deadlock: [
    run("T1", 0),
    run("T1", 0),
    run("T2", 1),
    run("T2", 1),
    run("T1", 2),
    run("T2", 2.5),
    check("T1", 3),
    run("T1", 3),
    run("T2", 3),
  ],
  ordered: [
    run("T1", 0),
    run("T1", 0),
    run("T2", 1),
    run("T2", 1),
    check("T2", 2),
    run("T1", 2),
    run("T1", 2),
    run("T2", 2),
    run("T2", 2),
  ],
};

export type TxStatus = "idle" | "active" | "waiting" | "committed" | "aborted";
export interface TxView {
  name: TxName;
  status: TxStatus;
  /** 다음에 보낼 줄 (1부터). 끝났으면 null */
  next: number | null;
  /** 이번 단계에 보낸(또는 기다리다 끝난) 줄. 이번에 움직이지 않았으면 null */
  ran: number | null;
  /** 기다리는 행과 기다리기 시작한 시각 */
  waitRow: number | null;
  waitSince: number | null;
  /** 마지막으로 받은 답: "balance 100", "UPDATE 1", "COMMIT", "ROLLBACK", "ERROR 40P01" */
  result: string | null;
}

export interface RowView {
  id: number;
  /** 확정된 잔액 */
  balance: number;
  /** 아직 확정하지 않은 새 값과 그 주인 */
  draft: { tx: TxName; balance: number } | null;
  /** 행 잠금을 쥔 트랜잭션과 그 세기 */
  holder: TxName | null;
  mode: RowLockMode | null;
  /** 이 행의 잠금을 기다리는 트랜잭션 (먼저 온 순서) */
  queue: readonly TxName[];
}

export interface DeadlockError {
  tx: TxName;
  sqlstate: "40P01";
  message: string;
  /** PostgreSQL 의 DETAIL 줄 (예시 프로세스 번호와 트랜잭션 번호) */
  detail: readonly string[];
}

export interface LocksState {
  scenario: LocksScenario;
  /** 첫 문장부터 흐른 시각(초) */
  time: number;
  txs: readonly TxView[];
  rows: readonly RowView[];
  /** 대기 그래프: from 이 to 가 끝나기를 기다린다 */
  edges: readonly { from: TxName; to: TxName }[];
  /** 대기 그래프에 고리가 있나 */
  cycle: boolean;
  /** 이번 단계에 한 교착 상태 검사 */
  check: { tx: TxName; found: boolean } | null;
  /** 이번 단계에 난 교착 상태 오류 */
  error: DeadlockError | null;
  /** 이번 단계에 바뀐 칸 */
  changed: readonly string[];
}

/** 장면에 쓰는 예시 프로세스 번호와 트랜잭션 번호(첫 쓰기 때 받는다고 보고 T1 이 먼저) */
export const PID: Record<TxName, number> = { T1: 4101, T2: 4102 };
export const XID: Record<TxName, number> = { T1: 751, T2: 752 };

// ---------------------------------------------------------------- 문구

const CAPTIONS: Record<Locale, Record<LocksScenario, readonly string[]>> = {
  ko: {
    wait: [
      "accounts 표의 두 행 id 1, 2 의 잔액은 모두 100 입니다. T1 은 id 1 에 50 을, T2 는 30 을 입금합니다. 둘 다 읽은 값으로 계산하기 전에 SELECT ... FOR UPDATE 로 행을 잠그며 읽습니다.",
      "T1 이 트랜잭션을 시작합니다.",
      "T1 이 id 1 을 FOR UPDATE 로 읽습니다. 아무도 이 행을 잠그지 않았으므로 바로 잠금을 얻고 잔액 100 을 받습니다.",
      "1초 뒤 T2 가 트랜잭션을 시작합니다.",
      "T2 도 id 1 을 FOR UPDATE 로 읽으려 하지만 FOR UPDATE 끼리는 충돌합니다. T2 는 T1 이 끝나기를 기다립니다. 대기 그래프에 T2 -> T1 이 생기고, pg_stat_activity 에서 T2 의 wait_event 는 transactionid 로 보입니다.",
      "T1 이 잔액을 150 으로 고칩니다. 아직 확정하지 않은 값이라 다른 트랜잭션의 보통 SELECT 에는 여전히 100 이 보입니다.",
      "T2 가 기다린 지 deadlock_timeout 인 1초가 지나 교착 상태 검사를 합니다. 대기 그래프에 고리가 없으므로 아무것도 하지 않고 계속 기다립니다.",
      "T1 이 확정합니다. 150 이 확정되고 T1 의 잠금이 풀립니다. 기다리던 T2 가 잠금을 얻고, 확정된 최신 값 150 을 받습니다.",
      "T2 가 150 에 30 을 더해 180 으로 고칩니다.",
      "T2 가 확정합니다. 두 입금이 모두 남아 잔액은 180 입니다. FOR UPDATE 없이 보통 SELECT 로 읽었다면 T2 는 100 을 받아 130 을 썼을 것입니다(갱신 손실).",
    ],
    deadlock: [
      "두 행의 잔액은 모두 100 입니다. T1 은 id 1 에서 id 2 로 30 을, T2 는 id 2 에서 id 1 로 50 을 옮깁니다. 두 트랜잭션이 같은 두 행을 반대 순서로 고칩니다.",
      "T1 이 트랜잭션을 시작합니다.",
      "T1 이 id 1 을 고칩니다(확정 전 70). 키가 아닌 열을 고치는 UPDATE 는 행 잠금 FOR NO KEY UPDATE 를 얻습니다.",
      "1초 뒤 T2 가 트랜잭션을 시작합니다.",
      "T2 가 id 2 를 고칩니다(확정 전 50). 서로 다른 행이라 기다리지 않습니다.",
      "T1 이 id 2 를 고치려 하지만 T2 가 쥐고 있어 기다립니다. 대기 그래프에 T1 -> T2 가 생깁니다.",
      "T2 가 id 1 을 고치려 하지만 T1 이 쥐고 있어 기다립니다. T2 -> T1 이 더해져 대기 그래프에 고리가 생겼습니다. 둘 다 상대가 끝나기를 기다리므로 어느 쪽도 나아갈 수 없지만, 아직 아무도 검사하지 않았습니다.",
      "먼저 기다린 T1 의 deadlock_timeout 인 1초가 지나 T1 이 검사를 합니다. 고리 T1 -> T2 -> T1 을 찾고 제 트랜잭션을 중단합니다(ERROR: deadlock detected, SQLSTATE 40P01). T1 의 잠금이 풀리고 확정 전 값 70 은 버려집니다. 기다리던 T2 가 id 1 의 잠금을 얻어 150 으로 고칩니다.",
      "T1 의 프로그램이 COMMIT 을 보내지만, 이미 중단된 트랜잭션이라 PostgreSQL 은 ROLLBACK 으로 답합니다. T1 의 이체는 처음부터 다시 보내야 합니다.",
      "T2 가 확정합니다. id 1 은 150, id 2 는 50 입니다. 어느 쪽이 중단될지는 실행마다 다를 수 있으므로, 어느 쪽이든 40P01 을 받으면 다시 하는 코드가 있어야 합니다.",
    ],
    ordered: [
      "교착 상태 시나리오와 같은 두 이체이지만, 이번에는 두 트랜잭션 모두 id 가 작은 행부터 고칩니다. T2 는 id 1 에 50 을 먼저 더하고 id 2 에서 50 을 뺍니다.",
      "T1 이 트랜잭션을 시작합니다.",
      "T1 이 id 1 을 고칩니다(확정 전 70).",
      "1초 뒤 T2 가 트랜잭션을 시작합니다.",
      "T2 도 id 1 부터 고치려 하므로 첫 행에서 바로 기다립니다. T2 는 아직 아무 잠금도 쥐지 않았으므로 T2 를 기다리는 트랜잭션은 없습니다.",
      "T2 가 기다린 지 1초가 지나 검사를 합니다. 대기 그래프는 T2 -> T1 하나뿐이라 고리가 없습니다.",
      "T1 이 id 2 를 고칩니다. 아무도 쥐지 않았으므로 바로 잠금을 얻습니다(확정 전 130).",
      "T1 이 확정합니다. 70 과 130 이 확정되고, 기다리던 T2 가 id 1 의 잠금을 얻어 확정된 70 에 50 을 더해 120 으로 고칩니다.",
      "T2 가 id 2 를 고칩니다(130 에서 50 을 빼 80).",
      "T2 가 확정합니다. id 1 은 120, id 2 는 80 이고 두 이체가 모두 반영되었습니다. 순서가 같으면 고리가 생길 수 없어 T2 는 1초 남짓 기다렸을 뿐 오류가 나지 않습니다.",
    ],
  },
  en: {
    wait: [
      "The two rows of the accounts table, id 1 and 2, both have a balance of 100. T1 deposits 50 into id 1 and T2 deposits 30. Before computing from what they read, both read the row with SELECT ... FOR UPDATE, which locks it.",
      "T1 starts a transaction.",
      "T1 reads id 1 FOR UPDATE. Nobody has locked the row, so it gets the lock at once and receives the balance 100.",
      "One second later, T2 starts a transaction.",
      "T2 also tries to read id 1 FOR UPDATE, but FOR UPDATE conflicts with FOR UPDATE. T2 waits for T1 to finish. The wait-for graph gets T2 -> T1, and in pg_stat_activity T2's wait_event shows as transactionid.",
      "T1 changes the balance to 150. The value is not committed yet, so a plain SELECT in another transaction still sees 100.",
      "T2 has waited for deadlock_timeout (1 second), so it runs a deadlock check. The wait-for graph has no cycle, so it does nothing and keeps waiting.",
      "T1 commits. 150 is committed and T1's lock is released. The waiting T2 gets the lock and receives the latest committed value, 150.",
      "T2 adds 30 to 150 and sets it to 180.",
      "T2 commits. Both deposits are kept and the balance is 180. Had T2 read with a plain SELECT instead of FOR UPDATE, it would have received 100 and written 130 (a lost update).",
    ],
    deadlock: [
      "Both rows have a balance of 100. T1 moves 30 from id 1 to id 2, and T2 moves 50 from id 2 to id 1. The two transactions change the same two rows in opposite order.",
      "T1 starts a transaction.",
      "T1 changes id 1 (70, not committed). An UPDATE that changes a non-key column takes the row lock FOR NO KEY UPDATE.",
      "One second later, T2 starts a transaction.",
      "T2 changes id 2 (50, not committed). The rows differ, so it does not wait.",
      "T1 tries to change id 2, but T2 holds it, so T1 waits. The wait-for graph gets T1 -> T2.",
      "T2 tries to change id 1, but T1 holds it, so T2 waits. With T2 -> T1 added, the wait-for graph now has a cycle. Each waits for the other to finish, so neither can move, but nobody has checked yet.",
      "T1, which started waiting first, reaches its deadlock_timeout (1 second) and runs the check. It finds the cycle T1 -> T2 -> T1 and aborts its own transaction (ERROR: deadlock detected, SQLSTATE 40P01). T1's locks are released and its uncommitted 70 is thrown away. The waiting T2 gets the lock on id 1 and sets it to 150.",
      "T1's program sends COMMIT, but the transaction is already aborted, so PostgreSQL answers ROLLBACK. T1's transfer has to be sent again from the start.",
      "T2 commits. id 1 is 150 and id 2 is 50. Which side is aborted can differ from run to run, so whichever side gets 40P01 needs code that retries.",
    ],
    ordered: [
      "The same two transfers as in the Deadlock scenario, but this time both transactions change the row with the smaller id first. T2 first adds 50 to id 1, then subtracts 50 from id 2.",
      "T1 starts a transaction.",
      "T1 changes id 1 (70, not committed).",
      "One second later, T2 starts a transaction.",
      "T2 also starts with id 1, so it waits right at the first row. T2 holds no lock yet, so no transaction waits for T2.",
      "T2 has waited for 1 second, so it runs the check. The wait-for graph has only T2 -> T1, so there is no cycle.",
      "T1 changes id 2. Nobody holds it, so it gets the lock at once (130, not committed).",
      "T1 commits. 70 and 130 are committed, and the waiting T2 gets the lock on id 1, adds 50 to the committed 70 and sets it to 120.",
      "T2 changes id 2 (130 minus 50 is 80).",
      "T2 commits. id 1 is 120 and id 2 is 80, and both transfers are applied. With the same order no cycle can form, so T2 only waited a little over a second and got no error.",
    ],
  },
};
export const LOCKS_CAPTIONS = CAPTIONS;

// ---------------------------------------------------------------- 기계

interface TxCtx {
  name: TxName;
  program: readonly Stmt[];
  pc: number;
  status: TxStatus;
  waitRow: number | null;
  waitSince: number | null;
  result: string | null;
}

interface RowCtx {
  id: number;
  balance: number;
  draft: { tx: TxName; balance: number } | null;
  holder: TxName | null;
  mode: RowLockMode | null;
  queue: TxName[];
}

const strongest = (a: RowLockMode | null, b: RowLockMode): RowLockMode =>
  a === null || ROW_LOCK_MODES.indexOf(b) > ROW_LOCK_MODES.indexOf(a) ? b : a;

/** 트랜잭션 둘과 행 둘의 작은 잠금 관리자 (READ COMMITTED) */
export class LockMachine {
  readonly txs: TxCtx[];
  readonly rows: RowCtx[] = [1, 2].map((id) => ({
    id,
    balance: 100,
    draft: null,
    holder: null,
    mode: null,
    queue: [],
  }));
  time = 0;
  error: DeadlockError | null = null;
  lastCheck: { tx: TxName; found: boolean } | null = null;
  /** 이번 단계에 움직인 트랜잭션과 그 줄 */
  moved = new Map<TxName, number>();

  constructor(readonly scenario: LocksScenario) {
    this.txs = TXS.map((name) => ({
      name,
      program: PROGRAM[scenario][name],
      pc: 0,
      status: "idle",
      waitRow: null,
      waitSince: null,
      result: null,
    }));
  }

  tx(name: TxName): TxCtx {
    const t = this.txs.find((x) => x.name === name);
    if (!t) throw new Error(name);
    return t;
  }

  row(id: number): RowCtx {
    const r = this.rows.find((x) => x.id === id);
    if (!r) throw new Error(`row ${id}`);
    return r;
  }

  /** 잠금을 얻을 수 있으면 얻고 true. 같은 트랜잭션은 자기와 충돌하지 않는다 */
  private tryLock(t: TxCtx, r: RowCtx, mode: RowLockMode): boolean {
    const other = r.holder !== null && r.holder !== t.name;
    if (other && r.mode !== null && conflicts(mode, r.mode)) return false;
    // 이 기계는 한 행에 주인 하나만 둔다. 충돌하지 않는 잠금을 둘이 함께 쥐는 경우(FOR SHARE 둘)는 시나리오에 없다
    if (other) throw new Error(`행 ${r.id}: 함께 쥐는 잠금은 이 기계가 다루지 않는다`);
    r.mode = strongest(r.holder === t.name ? r.mode : null, mode);
    r.holder = t.name;
    return true;
  }

  /** 잠금을 얻은 문장을 마저 실행한다 (READ COMMITTED: 확정된 최신 값 또는 제 확정 전 값 위에서) */
  private finish(t: TxCtx, s: Stmt) {
    if (s.kind === "lock") {
      const r = this.row(s.row);
      t.result = `balance ${r.draft?.tx === t.name ? r.draft.balance : r.balance}`;
    } else if (s.kind === "update") {
      const r = this.row(s.row);
      const base = r.draft?.tx === t.name ? r.draft.balance : r.balance;
      r.draft = { tx: t.name, balance: base + s.delta };
      t.result = "UPDATE 1";
    }
    t.pc++;
    t.status = "active";
    t.waitRow = null;
    t.waitSince = null;
  }

  /** 잠금을 놓고, 기다리던 트랜잭션에게 차례로 넘긴다 */
  private release(t: TxCtx, commit: boolean) {
    for (const r of this.rows) {
      if (r.draft?.tx === t.name) {
        if (commit) r.balance = r.draft.balance;
        r.draft = null;
      }
      r.queue = r.queue.filter((q) => q !== t.name);
      if (r.holder !== t.name) continue;
      r.holder = null;
      r.mode = null;
      const next = r.queue[0];
      if (!next) continue;
      const w = this.tx(next);
      const s = w.program[w.pc];
      const mode: RowLockMode = s.kind === "lock" ? s.mode : "FOR NO KEY UPDATE";
      if (this.tryLock(w, r, mode)) {
        r.queue.shift();
        this.moved.set(w.name, w.pc + 1);
        this.finish(w, s);
      }
    }
  }

  /** name 의 다음 문장 하나를 보낸다 */
  step(name: TxName, at: number) {
    this.begin(at);
    const t = this.tx(name);
    if (t.pc >= t.program.length) throw new Error(`${name} 은 이미 끝났다`);
    if (t.status === "waiting") throw new Error(`${name} 은 잠금을 기다리는 중이다`);
    const s = t.program[t.pc];
    this.moved.set(name, t.pc + 1);
    switch (s.kind) {
      case "begin":
        t.status = "active";
        t.result = "BEGIN";
        t.pc++;
        break;
      case "commit":
        if (t.status === "aborted") {
          // 중단된 트랜잭션의 COMMIT 은 ROLLBACK 으로 답한다
          t.result = "ROLLBACK";
          t.pc++;
        } else {
          t.result = "COMMIT";
          t.status = "committed";
          t.pc++;
          this.release(t, true);
        }
        break;
      case "lock":
      case "update": {
        if (t.status === "aborted") throw new Error(`${name} 은 중단되었다`);
        const r = this.row(s.row);
        const mode: RowLockMode = s.kind === "lock" ? s.mode : "FOR NO KEY UPDATE";
        if (this.tryLock(t, r, mode)) this.finish(t, s);
        else {
          t.status = "waiting";
          t.waitRow = r.id;
          t.waitSince = at;
          r.queue.push(t.name);
        }
        break;
      }
    }
  }

  /** 대기 그래프: 기다리는 트랜잭션에서 그 행의 잠금을 쥔 트랜잭션으로 */
  edges(): { from: TxName; to: TxName }[] {
    const out: { from: TxName; to: TxName }[] = [];
    for (const t of this.txs) {
      if (t.status !== "waiting" || t.waitRow === null) continue;
      const holder = this.row(t.waitRow).holder;
      if (holder && holder !== t.name) out.push({ from: t.name, to: holder });
    }
    return out;
  }

  /** from 에서 화살표를 따라가 from 으로 돌아오는가 */
  cycleFrom(from: TxName): boolean {
    const edges = this.edges();
    const seen = new Set<TxName>();
    let at: TxName | undefined = from;
    while (at !== undefined) {
      const e = edges.find((x) => x.from === at);
      if (!e) return false;
      if (e.to === from) return true;
      if (seen.has(e.to)) return false;
      seen.add(e.to);
      at = e.to;
    }
    return false;
  }

  /** name 이 deadlock_timeout 만큼 기다린 뒤 하는 교착 상태 검사. 고리가 있으면 제 트랜잭션을 중단한다 */
  check(name: TxName, at: number) {
    this.begin(at);
    const t = this.tx(name);
    if (t.status !== "waiting" || t.waitSince === null)
      throw new Error(`${name} 은 기다리지 않는다`);
    if (at - t.waitSince < DEADLOCK_TIMEOUT)
      throw new Error(`${name} 은 아직 deadlock_timeout 만큼 기다리지 않았다`);
    const found = this.cycleFrom(name);
    this.lastCheck = { tx: name, found };
    if (!found) return;
    const edges = this.edges();
    // DETAIL: 고리를 따라 "Process A waits for ShareLock on transaction X; blocked by process B." 를 한 줄씩
    const detail: string[] = [];
    let cur: TxName = name;
    do {
      const e = edges.find((x) => x.from === cur);
      if (!e) break;
      detail.push(
        `Process ${PID[e.from]} waits for ShareLock on transaction ${XID[e.to]}; blocked by process ${PID[e.to]}.`,
      );
      cur = e.to;
    } while (cur !== name);
    this.error = {
      tx: name,
      sqlstate: "40P01",
      message: "deadlock detected",
      detail,
    };
    const waitedLine = t.pc + 1;
    t.status = "aborted";
    t.result = "ERROR 40P01";
    t.waitRow = null;
    t.waitSince = null;
    // 중단된 트랜잭션의 프로그램은 이어서 COMMIT 을 보낸다(답은 ROLLBACK)
    t.pc = t.program.findIndex((s) => s.kind === "commit");
    this.moved.set(name, waitedLine);
    this.release(t, false);
  }

  private begin(at: number) {
    if (at < this.time) throw new Error(`시각이 거꾸로 간다: ${at} < ${this.time}`);
    this.time = at;
    this.moved = new Map();
    this.lastCheck = null;
    this.error = null;
  }

  view(): Omit<LocksState, "changed" | "scenario"> {
    const edges = this.edges();
    return {
      time: this.time,
      txs: this.txs.map((t) => ({
        name: t.name,
        status: t.status,
        next: t.pc >= t.program.length ? null : t.pc + 1,
        ran: this.moved.get(t.name) ?? null,
        waitRow: t.waitRow,
        waitSince: t.waitSince,
        result: t.result,
      })),
      rows: this.rows.map((r) => ({
        id: r.id,
        balance: r.balance,
        draft: r.draft && { ...r.draft },
        holder: r.holder,
        mode: r.mode,
        queue: [...r.queue],
      })),
      edges,
      cycle: this.txs.some((t) => this.cycleFrom(t.name)),
      check: this.lastCheck && { ...this.lastCheck },
      error: this.error && { ...this.error, detail: [...this.error.detail] },
    };
  }
}

/** 바뀐 칸을 찾으려고 상태를 칸 이름과 글자로 펼친다 */
function cells(s: Omit<LocksState, "changed">): Map<string, string> {
  const m = new Map<string, string>();
  m.set("time", String(s.time));
  for (const t of s.txs) {
    m.set(`${t.name}.status`, t.status);
    m.set(`${t.name}.next`, String(t.next));
    m.set(`${t.name}.result`, String(t.result));
  }
  for (const r of s.rows) {
    m.set(`row${r.id}.balance`, String(r.balance));
    m.set(`row${r.id}.draft`, r.draft ? `${r.draft.tx}:${r.draft.balance}` : "");
    m.set(`row${r.id}.holder`, r.holder ? `${r.holder}:${r.mode}` : "");
    m.set(`row${r.id}.queue`, r.queue.join(","));
  }
  m.set("edges", s.edges.map((e) => `${e.from}>${e.to}`).join(","));
  m.set("check", s.check ? `${s.check.tx}:${s.check.found}` : "");
  m.set("error", s.error ? s.error.tx : "");
  return m;
}

export function locksFrames(scenario: LocksScenario, locale: Locale): Frame<LocksState>[] {
  const m = new LockMachine(scenario);
  const captions = CAPTIONS[locale][scenario];
  const schedule = SCHEDULE[scenario];
  if (captions.length !== schedule.length + 1)
    throw new Error(`${scenario}: 설명 ${captions.length}개, 단계 ${schedule.length + 1}개`);
  const frames: Frame<LocksState>[] = [];
  let prev: Map<string, string> | null = null;
  const snap = (caption: string) => {
    const base: Omit<LocksState, "changed"> = { scenario, ...m.view() };
    const now = cells(base);
    const changed = prev ? [...now].filter(([k, v]) => prev?.get(k) !== v).map(([k]) => k) : [];
    prev = now;
    frames.push({ state: { ...base, changed }, caption });
  };
  snap(captions[0]);
  schedule.forEach((st, i) => {
    if ("tx" in st) m.step(st.tx, st.at);
    else m.check(st.check, st.at);
    snap(captions[i + 1]);
  });
  return frames;
}

/** 장면 요약 (스크린 리더와 e2e): 시각, 트랜잭션마다 상태와 다음 줄, 행마다 값과 잠금, 대기 그래프, 검사와 오류 */
export function stateLine(s: LocksState): string {
  const parts = [`t=${s.time}`];
  for (const t of s.txs) parts.push(`${t.name} ${t.status} next=${t.next ?? "-"}`);
  for (const r of s.rows) {
    const draft = r.draft ? ` draft=${r.draft.tx}:${r.draft.balance}` : "";
    const lock = r.holder ? ` lock=${r.holder}` : "";
    const wait = r.queue.length ? ` wait=${r.queue.join(",")}` : "";
    parts.push(`id${r.id}=${r.balance}${draft}${lock}${wait}`);
  }
  parts.push(
    `graph ${s.edges.map((e) => `${e.from}>${e.to}`).join(",") || "-"}${s.cycle ? " cycle" : ""}`,
  );
  if (s.check) parts.push(`check ${s.check.tx} ${s.check.found ? "found" : "none"}`);
  if (s.error) parts.push(`${s.error.tx} ${s.error.sqlstate}`);
  return parts.join("; ");
}
