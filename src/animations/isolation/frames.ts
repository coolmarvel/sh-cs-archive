// 격리 수준 애니메이션의 프레임 생성기 (DB-004, CASE-072, CASE-073, CASE-074).
// 작은 MVCC 흉내를 실제로 돌린다: 행마다 확정 값과 확정 전 새 버전(주인), 행 잠금. 읽기는 READ COMMITTED 면
// 문장마다, REPEATABLE READ 이상이면 첫 읽기에서 찍은 스냅숏에서. 남이 잠근 행을 쓰려면 기다리고, 깨어났을 때
// 그 행이 내 스냅숏 뒤에 확정된 것이면 REPEATABLE READ 이상은 40001(먼저 고친 쪽이 이긴다). SERIALIZABLE 은
// 확정할 때 "나를 읽고 남이 쓴 것(들어오는 rw)" 과 "내가 읽고 이미 확정한 남이 쓴 것(나가는 rw)" 이 함께 있으면
// 40001 로 되돌린다(PostgreSQL SSI 의 위험한 구조를 줄인 규칙). 결과는 PostgreSQL 17 에서 두 세션으로 본 값과 같다.
// 자바로 치면 Connection 두 개를 번갈아 부르는 테스트를 한 줄씩 기록하는 셈이다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type IsoScenario = "reread" | "lost" | "skew";
export type IsoLevel = "rc" | "rr" | "ser";
export type Tx = 1 | 2;

export const LEVELS: Record<IsoScenario, readonly [IsoLevel, IsoLevel]> = {
  reread: ["rc", "rr"],
  lost: ["rc", "rr"],
  skew: ["rr", "ser"],
};

export const LEVEL_NAME: Record<IsoLevel, string> = {
  rc: "READ COMMITTED",
  rr: "REPEATABLE READ",
  ser: "SERIALIZABLE",
};

export interface RowView {
  name: string;
  committed: string;
  /** 확정 전 새 버전과 그 주인 */
  pending: { value: string; owner: Tx } | null;
  lock: Tx | null;
}

export type ResultKind = "ok" | "wait" | "error" | "rollback" | "commit";

export interface LogEntry {
  tx: Tx;
  stmt: string;
  result: string;
  kind: ResultKind;
  /** 실패 뒤 처음부터 다시 한 시도의 첫 줄 */
  retry: boolean;
}

export type TxStatus = "idle" | "active" | "waiting" | "committed" | "aborted";

export interface IsoState {
  scenario: IsoScenario;
  level: IsoLevel;
  event: "start" | "step" | "end";
  rows: RowView[];
  log: LogEntry[];
  /** 이번 단계에 더한 줄 (없으면 -1) */
  current: number;
  status: Record<Tx, TxStatus>;
  /** 스냅숏 글: RR 이상은 첫 읽기 뒤 "A = 100", RC 는 null(문장마다) */
  snapshot: Record<Tx, string | null>;
  /** 이번 단계에 확정 값이 바뀐 행 */
  changed: string[];
}

// ---- 흉내 엔진 ---------------------------------------------------------------

interface Version {
  value: string;
  /** 확정 순번 (0 = 처음부터 있던 값) */
  seq: number;
}

interface Row {
  name: string;
  versions: Version[];
  pending: { value: string; owner: Tx } | null;
}

interface TxCtx {
  status: TxStatus;
  /** 스냅숏 순번: 이 순번까지 확정된 것만 보인다. null 이면 아직 안 찍음 */
  snap: number | null;
  reads: Set<string>;
  writes: Set<string>;
  /** 시작할 때의 확정 순번 (동시에 돈 트랜잭션 판단) */
  startSeq: number;
  /** 확정 순번 (확정했을 때) */
  commitSeq: number | null;
  /** 이전 시도에서 남의 확정과 겹친 기록 (SSI) */
  aborted: boolean;
}

class Db {
  rows: Row[];
  seq = 0;
  tx: Record<Tx, TxCtx>;
  constructor(
    init: [string, string][],
    readonly level: IsoLevel,
  ) {
    this.rows = init.map(([name, value]) => ({
      name,
      versions: [{ value, seq: 0 }],
      pending: null,
    }));
    this.tx = { 1: this.fresh(), 2: this.fresh() };
  }
  fresh(): TxCtx {
    return {
      status: "idle",
      snap: null,
      reads: new Set(),
      writes: new Set(),
      startSeq: this.seq,
      commitSeq: null,
      aborted: false,
    };
  }
  row(name: string) {
    return this.rows.find((r) => r.name === name)!;
  }
  begin(t: Tx) {
    this.tx[t] = this.fresh();
    this.tx[t].status = "active";
  }
  /** 이 트랜잭션이 지금 보는 값 */
  read(t: Tx, name: string): string {
    const ctx = this.tx[t];
    const r = this.row(name);
    ctx.reads.add(name);
    if (r.pending && r.pending.owner === t) return r.pending.value;
    if (this.level === "rc") return r.versions.at(-1)!.value;
    if (ctx.snap === null) ctx.snap = this.seq;
    return r.versions.filter((v) => v.seq <= ctx.snap!).at(-1)!.value;
  }
  /** 쓰기 시도: 남이 잠갔으면 "wait", 스냅숏 뒤 확정과 겹치면 "conflict" */
  write(t: Tx, name: string, value: string): "ok" | "wait" | "conflict" {
    const r = this.row(name);
    if (r.pending && r.pending.owner !== t) {
      this.tx[t].status = "waiting";
      return "wait";
    }
    const ctx = this.tx[t];
    if (this.level !== "rc") {
      if (ctx.snap === null) ctx.snap = this.seq;
      if (r.versions.at(-1)!.seq > ctx.snap) {
        ctx.status = "aborted";
        return "conflict";
      }
    }
    r.pending = { value, owner: t };
    ctx.writes.add(name);
    ctx.status = "active";
    return "ok";
  }
  /** 확정. SERIALIZABLE 의 위험한 구조면 "conflict" 로 되돌린다 */
  commit(t: Tx): "ok" | "conflict" | "rolledback" {
    const ctx = this.tx[t];
    if (ctx.status === "aborted") {
      this.rollback(t);
      return "rolledback";
    }
    if (this.level === "ser") {
      const o = this.tx[t === 1 ? 2 : 1];
      const concurrent = o.status !== "idle";
      const outToCommitted =
        concurrent &&
        o.commitSeq !== null &&
        o.commitSeq > ctx.startSeq &&
        [...ctx.reads].some((n) => o.writes.has(n));
      const inFromOther = concurrent && [...o.reads].some((n) => ctx.writes.has(n));
      if (outToCommitted && inFromOther) {
        this.rollback(t);
        return "conflict";
      }
    }
    this.seq++;
    for (const r of this.rows)
      if (r.pending?.owner === t) {
        r.versions.push({ value: r.pending.value, seq: this.seq });
        r.pending = null;
      }
    ctx.status = "committed";
    ctx.commitSeq = this.seq;
    return "ok";
  }
  rollback(t: Tx) {
    for (const r of this.rows) if (r.pending?.owner === t) r.pending = null;
    this.tx[t].status = "aborted";
  }
  committed(name: string) {
    return this.row(name).versions.at(-1)!.value;
  }
}

// ---- 문구 ---------------------------------------------------------------------

const TEXT = {
  ko: {
    start: {
      reread: (lv: string) => `${lv}. A 는 100 으로 확정되어 있다. T1 이 같은 행을 세 번 읽는다`,
      lost: (lv: string) =>
        `${lv}. A 는 100. T1 은 읽은 값에 50 을, T2 는 30 을 더해 프로그램에서 계산한 값을 쓴다`,
      skew: (lv: string) =>
        `${lv}. kim 과 lee 가 당직. 규칙: 당직이 두 명 이상이면 자기만 빠질 수 있다(늘 한 명은 남아야 한다)`,
    },
    readA: (t: Tx, v: string, rc: boolean, first: boolean) =>
      rc
        ? `T${t} 가 A 를 읽는다: ${v}. READ COMMITTED 는 문장마다 그때까지 확정된 값을 본다`
        : first
          ? `T${t} 가 A 를 읽는다: ${v}. 첫 읽기라 여기서 스냅숏을 찍는다. 이 트랜잭션은 끝까지 이 시점의 확정 값만 본다`
          : `T${t} 가 A 를 읽는다: ${v}. 스냅숏의 값이라 그 뒤의 확정은 안 보인다`,
    plan: (t: Tx, v: string, plus: number, out: string) =>
      `T${t} 가 A 를 읽어 ${v}. 프로그램이 ${v} + ${plus} = ${out} 을 계산해 둔다`,
    update: (t: Tx, name: string, v: string) =>
      `T${t} 가 ${name} 을 ${v} 로 고친다. 확정 전 새 버전이 생기고 행 잠금은 T${t}. 남에게는 아직 안 보인다`,
    wait: (t: Tx, o: Tx) =>
      `T${t} 의 UPDATE 는 같은 행을 T${o} 가 잠가 기다린다. 확정 전 값에 덮어쓰지 않는다(더티 쓰기 없음)`,
    commit: (t: Tx, what: string) => `T${t} 확정: ${what}. 잠금이 풀린다`,
    wakeOk: (t: Tx, v: string) =>
      `깨어난 T${t} 의 UPDATE 가 그대로 실행되어 A = ${v}. READ COMMITTED 는 막 확정된 행에 다시 쓴다`,
    wakeErr: (t: Tx) =>
      `깨어난 T${t} 의 UPDATE 가 실패: 40001 could not serialize access due to concurrent update. 내 스냅숏 뒤에 남이 고친 행이다`,
    lostEnd: (v: string) =>
      `T2 확정: A = ${v}. T1 이 더한 50 이 사라졌다(갱신 손실). 오류는 하나도 없었다`,
    rollbackTag: (t: Tx) =>
      `T${t} 의 COMMIT 은 오류 없이 ROLLBACK 을 돌려준다. 실패한 트랜잭션은 확정할 수 없다`,
    retryRead: (t: Tx, v: string, out: string) =>
      `T${t} 가 처음부터 다시: A 를 읽어 ${v}, 계산하면 ${out}. 응용이 40001 을 받으면 다시 하는 것이 정해진 대응이다`,
    retryCommit: (t: Tx, v: string) => `T${t} 확정: A = ${v}. 두 갱신이 모두 남았다`,
    count: (t: Tx, n: string, rc: boolean) =>
      `T${t} 가 당직 인원을 센다: ${n}명.${rc ? "" : " 첫 읽기라 스냅숏을 찍는다."} 둘 이상이니 빠져도 된다고 판단한다`,
    off: (t: Tx, name: string) =>
      `T${t} 가 자기 행 ${name} 만 off 로 고친다. 서로 다른 행이라 기다리지 않는다`,
    skewOk: () =>
      `T2 확정: 둘 다 빠져 당직이 0명. 각자 본 스냅숏에서는 규칙을 지켰지만 합치면 깨졌다(쓰기 스큐)`,
    skewErr: () =>
      `T2 의 COMMIT 이 실패: 40001 could not serialize access due to read/write dependencies among transactions. 서로 상대가 바꾼 행을 읽었다`,
    retryCount: (n: string) =>
      `T2 가 처음부터 다시: 인원 ${n}명. 이제 빠지면 아무도 안 남으니 고치지 않는다`,
    retryKeep: () => `T2 확정(바꾼 것 없음): kim off, lee on. 규칙이 지켜졌다`,
    rereadEnd: (vals: string[], rc: boolean) =>
      rc
        ? `T1 확정. 같은 행을 세 번 읽어 ${vals.join(", ")}: 트랜잭션 안에서 값이 바뀌었다(반복 불가능한 읽기)`
        : `T1 확정. 같은 행을 세 번 읽어 ${vals.join(", ")}: 스냅숏 덕에 끝까지 같다`,
    status: {
      idle: "-",
      active: "진행 중",
      waiting: "기다림",
      committed: "확정",
      aborted: "실패",
    } as Record<TxStatus, string>,
    snapshot: "스냅숏",
    perStatement: "스냅숏: 문장마다",
    waitResult: (o: Tx) => `기다림(T${o})`,
    level: "격리 수준",
    table: { row: "행", committed: "확정 값", pending: "확정 전(주인)", lock: "잠금" },
  },
  en: {
    start: {
      reread: (lv: string) => `${lv}. A is committed as 100. T1 reads the same row three times`,
      lost: (lv: string) =>
        `${lv}. A is 100. T1 adds 50 and T2 adds 30 to what they read, computing the new value in the program`,
      skew: (lv: string) =>
        `${lv}. kim and lee are on call. Rule: you may leave only while two or more are on call (one must stay)`,
    },
    readA: (t: Tx, v: string, rc: boolean, first: boolean) =>
      rc
        ? `T${t} reads A: ${v}. READ COMMITTED sees what was committed when each statement starts`
        : first
          ? `T${t} reads A: ${v}. This first read takes the snapshot; the transaction sees only values committed by now`
          : `T${t} reads A: ${v}. It comes from the snapshot, so later commits stay invisible`,
    plan: (t: Tx, v: string, plus: number, out: string) =>
      `T${t} reads A: ${v}. The program computes ${v} + ${plus} = ${out}`,
    update: (t: Tx, name: string, v: string) =>
      `T${t} sets ${name} to ${v}. An uncommitted new version appears and T${t} holds the row lock. Others cannot see it yet`,
    wait: (t: Tx, o: Tx) =>
      `T${t}'s UPDATE waits because T${o} locked the same row. It never writes over an uncommitted value (no dirty write)`,
    commit: (t: Tx, what: string) => `T${t} commits: ${what}. The lock is released`,
    wakeOk: (t: Tx, v: string) =>
      `T${t}'s UPDATE wakes up and runs as is: A = ${v}. READ COMMITTED writes over the row that was just committed`,
    wakeErr: (t: Tx) =>
      `T${t}'s UPDATE wakes up and fails: 40001 could not serialize access due to concurrent update. Someone changed the row after my snapshot`,
    lostEnd: (v: string) =>
      `T2 commits: A = ${v}. The 50 that T1 added is gone (lost update), and there was no error at all`,
    rollbackTag: (t: Tx) =>
      `T${t}'s COMMIT returns ROLLBACK without an error. A failed transaction cannot commit`,
    retryRead: (t: Tx, v: string, out: string) =>
      `T${t} starts over: reads A as ${v} and computes ${out}. Retrying on 40001 is the expected reaction`,
    retryCommit: (t: Tx, v: string) => `T${t} commits: A = ${v}. Both updates survive`,
    count: (t: Tx, n: string, rc: boolean) =>
      `T${t} counts who is on call: ${n}.${rc ? "" : " This first read takes the snapshot."} Two or more, so it decides it may leave`,
    off: (t: Tx, name: string) =>
      `T${t} turns off only its own row, ${name}. Different rows, so nobody waits`,
    skewOk: () =>
      `T2 commits: both left and nobody is on call. Each snapshot kept the rule, but together they broke it (write skew)`,
    skewErr: () =>
      `T2's COMMIT fails: 40001 could not serialize access due to read/write dependencies among transactions. Each read a row the other changed`,
    retryCount: (n: string) =>
      `T2 starts over: ${n} on call. Leaving now would leave nobody, so it changes nothing`,
    retryKeep: () => `T2 commits (no change): kim off, lee on. The rule holds`,
    rereadEnd: (vals: string[], rc: boolean) =>
      rc
        ? `T1 commits. Three reads of the same row gave ${vals.join(", ")}: the value changed inside the transaction (non-repeatable read)`
        : `T1 commits. Three reads of the same row gave ${vals.join(", ")}: the snapshot keeps it the same to the end`,
    status: {
      idle: "-",
      active: "active",
      waiting: "waiting",
      committed: "committed",
      aborted: "failed",
    } as Record<TxStatus, string>,
    snapshot: "snapshot",
    perStatement: "snapshot: per statement",
    waitResult: (o: Tx) => `wait (T${o})`,
    level: "Isolation level",
    table: { row: "row", committed: "committed", pending: "uncommitted (owner)", lock: "lock" },
  },
} as const;

export const ISO_TEXT = TEXT;

// ---- 기록기 -------------------------------------------------------------------

class Recorder {
  frames: Frame<IsoState>[] = [];
  log: LogEntry[] = [];
  snapshot: Record<Tx, string | null> = { 1: null, 2: null };
  private last: Record<string, string> = {};
  constructor(
    readonly db: Db,
    readonly scenario: IsoScenario,
  ) {
    for (const r of db.rows) this.last[r.name] = db.committed(r.name);
  }
  add(tx: Tx, stmt: string, result: string, kind: ResultKind, retry = false) {
    this.log.push({ tx, stmt, result, kind, retry });
  }
  push(event: IsoState["event"], caption: string, current = -1) {
    const db = this.db;
    const changed = db.rows
      .filter((r) => db.committed(r.name) !== this.last[r.name])
      .map((r) => r.name);
    for (const r of db.rows) this.last[r.name] = db.committed(r.name);
    this.frames.push({
      state: {
        scenario: this.scenario,
        level: db.level,
        event,
        rows: db.rows.map((r) => ({
          name: r.name,
          committed: db.committed(r.name),
          pending: r.pending ? { ...r.pending } : null,
          lock: r.pending?.owner ?? null,
        })),
        log: this.log.map((e) => ({ ...e })),
        current,
        status: { 1: db.tx[1].status, 2: db.tx[2].status },
        snapshot: { ...this.snapshot },
        changed,
      },
      caption,
    });
  }
  /** 방금 더한 줄을 이번 단계로 */
  step(caption: string) {
    this.push("step", caption, this.log.length - 1);
  }
}

// ---- 시나리오 -----------------------------------------------------------------

function reread(level: IsoLevel, t: (typeof TEXT)[Locale]): Frame<IsoState>[] {
  const db = new Db([["A", "100"]], level);
  const r = new Recorder(db, "reread");
  const rc = level === "rc";
  r.push("start", t.start.reread(LEVEL_NAME[level]));
  const seen: string[] = [];
  const readA = (first: boolean, stmt: string) => {
    const v = db.read(1, "A");
    seen.push(v);
    if (!rc && first) r.snapshot[1] = `A = ${v}`;
    r.add(1, stmt, v, "ok");
    r.step(t.readA(1, v, rc, first));
  };
  db.begin(1);
  readA(true, "BEGIN; SELECT A");
  db.begin(2);
  db.write(2, "A", "150");
  r.add(2, "BEGIN; UPDATE A=150", "UPDATE 1", "ok");
  r.step(t.update(2, "A", "150"));
  readA(false, "SELECT A");
  db.commit(2);
  r.add(2, "COMMIT", "COMMIT", "commit");
  r.step(t.commit(2, "A = 150"));
  readA(false, "SELECT A");
  db.commit(1);
  r.add(1, "COMMIT", "COMMIT", "commit");
  r.push("end", t.rereadEnd(seen, rc), r.log.length - 1);
  return r.frames;
}

function lost(level: IsoLevel, t: (typeof TEXT)[Locale]): Frame<IsoState>[] {
  const db = new Db([["A", "100"]], level);
  const r = new Recorder(db, "lost");
  const rc = level === "rc";
  r.push("start", t.start.lost(LEVEL_NAME[level]));
  const plus: Record<Tx, number> = { 1: 50, 2: 30 };
  const plan: Record<Tx, string> = { 1: "", 2: "" };
  const readPlan = (tx: Tx, retry: boolean, caption: typeof t.plan | typeof t.retryRead) => {
    db.begin(tx);
    const v = db.read(tx, "A");
    plan[tx] = String(Number(v) + plus[tx]);
    if (!rc) r.snapshot[tx] = `A = ${v}`;
    r.add(tx, "BEGIN; SELECT A", v, "ok", retry);
    r.step(
      caption === t.plan
        ? t.plan(tx, v, plus[tx], plan[tx])
        : (caption as typeof t.retryRead)(tx, v, plan[tx]),
    );
  };
  readPlan(1, false, t.plan);
  readPlan(2, false, t.plan);
  db.write(1, "A", plan[1]);
  r.add(1, `UPDATE A=${plan[1]}`, "UPDATE 1", "ok");
  r.step(t.update(1, "A", plan[1]));
  const w = db.write(2, "A", plan[2]);
  if (w !== "wait") throw new Error("T2 should wait");
  r.add(2, `UPDATE A=${plan[2]}`, t.waitResult(1), "wait");
  r.step(t.wait(2, 1));
  db.commit(1);
  r.add(1, "COMMIT", "COMMIT", "commit");
  r.step(t.commit(1, `A = ${plan[1]}`));
  // 잠금이 풀려 T2 의 UPDATE 가 다시 돈다
  const again = db.write(2, "A", plan[2]);
  if (again === "ok") {
    r.add(2, "(UPDATE)", "UPDATE 1", "ok");
    r.step(t.wakeOk(2, plan[2]));
    db.commit(2);
    r.add(2, "COMMIT", "COMMIT", "commit");
    r.push("end", t.lostEnd(db.committed("A")), r.log.length - 1);
    return r.frames;
  }
  r.add(2, "(UPDATE)", "40001", "error");
  r.step(t.wakeErr(2));
  db.commit(2);
  r.add(2, "COMMIT", "ROLLBACK", "rollback");
  r.step(t.rollbackTag(2));
  readPlan(2, true, t.retryRead);
  db.write(2, "A", plan[2]);
  r.add(2, `UPDATE A=${plan[2]}`, "UPDATE 1", "ok");
  r.step(t.update(2, "A", plan[2]));
  db.commit(2);
  r.add(2, "COMMIT", "COMMIT", "commit");
  r.push("end", t.retryCommit(2, db.committed("A")), r.log.length - 1);
  return r.frames;
}

function skew(level: IsoLevel, t: (typeof TEXT)[Locale]): Frame<IsoState>[] {
  const db = new Db(
    [
      ["kim", "on"],
      ["lee", "on"],
    ],
    level,
  );
  const r = new Recorder(db, "skew");
  r.push("start", t.start.skew(LEVEL_NAME[level]));
  const count = (tx: Tx) => {
    const seen = ["kim", "lee"].map((n) => [n, db.read(tx, n)] as const);
    // RR 이상의 스냅숏은 첫 읽기에서 본 행 값 그대로
    r.snapshot[tx] = seen.map(([n, v]) => `${n} ${v}`).join(", ");
    return String(seen.filter(([, v]) => v === "on").length);
  };
  const me: Record<Tx, string> = { 1: "kim", 2: "lee" };
  const counted: Record<Tx, string> = { 1: "", 2: "" };
  for (const tx of [1, 2] as const) {
    db.begin(tx);
    counted[tx] = count(tx);
    r.add(tx, "BEGIN; SELECT count", counted[tx], "ok");
    r.step(t.count(tx, counted[tx], false));
  }
  for (const tx of [1, 2] as const) {
    if (Number(counted[tx]) < 2) continue;
    db.write(tx, me[tx], "off");
    r.add(tx, `UPDATE ${me[tx]}=off`, "UPDATE 1", "ok");
    r.step(t.off(tx, me[tx]));
  }
  db.commit(1);
  r.add(1, "COMMIT", "COMMIT", "commit");
  r.step(t.commit(1, "kim off"));
  const c = db.commit(2);
  if (c === "ok") {
    r.add(2, "COMMIT", "COMMIT", "commit");
    r.push("end", t.skewOk(), r.log.length - 1);
    return r.frames;
  }
  r.add(2, "COMMIT", "40001", "error");
  r.step(t.skewErr());
  db.begin(2);
  const n = count(2);
  r.add(2, "BEGIN; SELECT count", n, "ok", true);
  r.step(t.retryCount(n));
  db.commit(2);
  r.add(2, "COMMIT", "COMMIT", "commit");
  r.push("end", t.retryKeep(), r.log.length - 1);
  return r.frames;
}

export function isolationFrames(
  scenario: IsoScenario,
  level: IsoLevel,
  locale: Locale,
): Frame<IsoState>[] {
  const t = TEXT[locale];
  if (scenario === "reread") return reread(level, t);
  if (scenario === "lost") return lost(level, t);
  return skew(level, t);
}

/** 스냅숏 글 (장면 위 줄): RC 는 문장마다, RR 이상은 찍은 값 */
export function snapshotText(s: IsoState, tx: Tx, locale: Locale): string {
  const t = TEXT[locale];
  if (s.level === "rc") return t.perStatement;
  return `${t.snapshot}: ${s.snapshot[tx] ?? "-"}`;
}
