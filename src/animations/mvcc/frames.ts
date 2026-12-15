// MVCC 와 스냅숏 장면 (DB-005). 행 하나(계좌 A)의 버전이 든 페이지, pg_xact, 두 트랜잭션을 실제 규칙으로 돌린다.
// 판정은 레슨 "행 버전을 볼 수 있나" 절의 순서(PostgreSQL HeapTupleSatisfiesMVCC 를 줄인 것): 넣은 쪽 xmin 이
// 스냅숏 xmax 이상, 진행 중 목록, 되돌림이면 안 보임. 넣은 쪽이 확정이면 지운 쪽 xmax 가 0, xmax 이상, 진행 중,
// 되돌림이면 보이고 확정이면 안 보임. xid 600, 601 과 값은 설명용 예시다(레슨 본문 실험의 번호와 다르다).
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export type MvccScenario = "update" | "rollback" | "vacuum";
export type Level = "rc" | "rr";
export type XactStatus = "committed" | "running" | "aborted";
export type TxStatus = "idle" | "running" | "committed" | "aborted";
export type Reason =
  | "xmax-zero"
  | "xmin-future"
  | "xmin-in-xip"
  | "xmin-aborted"
  | "xmax-future"
  | "xmax-in-xip"
  | "xmax-aborted"
  | "xmax-committed";

export interface Version {
  lp: number;
  kind: "normal";
  xmin: number;
  /** 지운 트랜잭션, 없으면 0 */
  xmax: number;
  /** t_ctid 의 항목 번호 (페이지는 늘 0) */
  next: number;
  value: number;
}
export interface Redirect {
  lp: number;
  kind: "redirect";
  to: number;
}
export type Line = Version | Redirect;

export interface Snapshot {
  xmin: number;
  xmax: number;
  xip: number[];
}

export interface Verdict {
  visible: boolean;
  reason: Reason;
}

export type SnapNote = "none" | "held" | "between" | "ended";

export type Result =
  | { kind: "read"; value: number }
  | { kind: "vacuum"; cutoff: number; removed: number; kept: number };

export interface MvccState {
  scenario: MvccScenario;
  level: Level;
  page: Line[];
  xact: [number, XactStatus][];
  status: { 1: TxStatus; 2: TxStatus };
  /** T2 의 스냅숏 (없으면 null, 까닭은 snapNote) */
  snapshot: Snapshot | null;
  snapNote: SnapNote;
  /** 페이지 줄마다 T2 스냅숏의 판정 (스냅숏이 없거나 redirect 줄이면 null) */
  verdicts: (Verdict | null)[];
  /** 이번 단계를 일으킨 쪽과 문장 */
  actor: "T1" | "T2" | "VACUUM" | null;
  sql: string[];
  result: Result | null;
  /** 앞 단계와 달라진 칸: "lp:열", "xact:xid" */
  changed: string[];
}

export const LEVELS: Record<MvccScenario, readonly Level[]> = {
  update: ["rc", "rr"],
  rollback: ["rc"],
  vacuum: ["rr"],
};
export const LEVEL_NAME: Record<Level, string> = { rc: "READ COMMITTED", rr: "REPEATABLE READ" };

export const snapText = (s: Snapshot) => `${s.xmin}:${s.xmax}:${s.xip.join(",")}`;
export const ctidText = (n: number) => `(0,${n})`;

/** 스냅숏 판정: 레슨의 판정 순서 그대로 */
export function judge(v: Version, snap: Snapshot, xact: ReadonlyMap<number, XactStatus>): Verdict {
  if (v.xmin >= snap.xmax) return { visible: false, reason: "xmin-future" };
  if (snap.xip.includes(v.xmin)) return { visible: false, reason: "xmin-in-xip" };
  if (xact.get(v.xmin) === "aborted") return { visible: false, reason: "xmin-aborted" };
  if (v.xmax === 0) return { visible: true, reason: "xmax-zero" };
  if (v.xmax >= snap.xmax) return { visible: true, reason: "xmax-future" };
  if (snap.xip.includes(v.xmax)) return { visible: true, reason: "xmax-in-xip" };
  if (xact.get(v.xmax) === "aborted") return { visible: true, reason: "xmax-aborted" };
  return { visible: false, reason: "xmax-committed" };
}

export const MVCC_TEXT = {
  ko: {
    head: ["lp", "xmin", "xmax", "t_ctid", "balance", "T2 에게", "까닭"],
    visible: "보임",
    hidden: "안 보임",
    redirect: (to: number) => `redirect: lp${to} 로`,
    reason: {
      "xmax-zero": "지운 쪽 없음",
      "xmin-future": "넣은 쪽이 스냅숏 xmax 이상",
      "xmin-in-xip": "넣은 쪽이 진행 중 목록에",
      "xmin-aborted": "넣은 쪽 되돌림",
      "xmax-future": "지운 쪽이 스냅숏 xmax 이상",
      "xmax-in-xip": "지운 쪽이 진행 중 목록에",
      "xmax-aborted": "지운 쪽 되돌림",
      "xmax-committed": "지운 쪽 확정",
    } satisfies Record<Reason, string>,
    xact: { committed: "확정", running: "진행 중", aborted: "되돌림" } satisfies Record<
      XactStatus,
      string
    >,
    tx: {
      idle: "시작 전",
      running: "진행 중",
      committed: "확정",
      aborted: "되돌림",
    } satisfies Record<TxStatus, string>,
    snapshot: "T2 스냅숏",
    snapNote: {
      none: "- (시작 전)",
      held: "",
      between: "- (문장 사이에는 없음)",
      ended: "- (끝남)",
    } satisfies Record<SnapNote, string>,
    read: (v: number) => `T2 가 읽은 balance = ${v}`,
    vacuum: (c: number, r: number, k: number) =>
      `VACUUM: 청소 기준 ${c}, 지움 ${r}, 아직 못 지움 ${k}`,
    start: "처음 상태",
  },
  en: {
    head: ["lp", "xmin", "xmax", "t_ctid", "balance", "to T2", "why"],
    visible: "visible",
    hidden: "hidden",
    redirect: (to: number) => `redirect to lp${to}`,
    reason: {
      "xmax-zero": "not deleted",
      "xmin-future": "inserter at or above snapshot xmax",
      "xmin-in-xip": "inserter in the in-progress list",
      "xmin-aborted": "inserter rolled back",
      "xmax-future": "deleter at or above snapshot xmax",
      "xmax-in-xip": "deleter in the in-progress list",
      "xmax-aborted": "deleter rolled back",
      "xmax-committed": "deleter committed",
    } satisfies Record<Reason, string>,
    xact: { committed: "committed", running: "in progress", aborted: "aborted" } satisfies Record<
      XactStatus,
      string
    >,
    tx: {
      idle: "not started",
      running: "running",
      committed: "committed",
      aborted: "rolled back",
    } satisfies Record<TxStatus, string>,
    snapshot: "T2 snapshot",
    snapNote: {
      none: "- (not started)",
      held: "",
      between: "- (none between statements)",
      ended: "- (ended)",
    } satisfies Record<SnapNote, string>,
    read: (v: number) => `T2 read balance = ${v}`,
    vacuum: (c: number, r: number, k: number) =>
      `VACUUM: cutoff ${c}, removed ${r}, not yet removable ${k}`,
    start: "Starting state",
  },
} as const;

const CAPTIONS = {
  ko: {
    start:
      "처음 페이지: 계좌 A 의 버전 하나(lp1). xid 600 이 넣고 확정했으므로 xmin 600, 지운 쪽이 없어 xmax 0, t_ctid 는 자기 자리 (0,1). 다음에 나눠 줄 xid 는 601",
    t2Begin: (level: Level, snap: string, v: number) =>
      level === "rr"
        ? `T2 가 REPEATABLE READ 로 시작해 A 를 읽는다. 첫 문장에서 찍은 스냅숏 ${snap} 을 트랜잭션 끝까지 쓴다. 읽기만 하므로 xid 는 받지 않는다. lp1 이 보여 ${v}`
        : `T2 가 READ COMMITTED 로 시작해 A 를 읽는다. 이 문장의 스냅숏은 ${snap}(끝난 xid 는 600 까지). 읽기만 하므로 xid 는 받지 않는다. lp1 이 보여 ${v}`,
    t1Update: (value: number, note: string) =>
      `T1 이 A 를 ${value} 로 고친다. 처음 쓰는 순간 xid 601 을 받는다. 제자리에서 고치지 않고 lp1 의 xmax 에 601 을 적고 새 버전 lp2(xmin 601)를 쓴다. lp1 의 t_ctid 는 이제 (0,2)${note}`,
    noteBetween: ". T2 는 문장 사이라 쥔 스냅숏이 없다",
    noteHeld:
      ". T2 의 스냅숏에서 601 은 xmax 이상이라 아직 안 끝난 트랜잭션: lp1 은 보이고 lp2 는 안 보인다",
    noteNotStarted: ". T2 는 아직 시작 전",
    t2Reread: (level: Level, snap: string, v: number) =>
      level === "rr"
        ? `T2 가 다시 읽는다. 같은 스냅숏 ${snap} 이라 판정도 같다: ${v}`
        : `T2 가 다시 읽는다. 새 문장이라 스냅숏을 새로 찍지만 601 이 아직 돌고 있어 ${snap} 그대로. 지운 601 이 안 끝나 lp1 이 보여 ${v}`,
    t1Commit: (level: Level) =>
      `T1 이 확정한다. pg_xact 의 601 이 확정으로 바뀔 뿐, 페이지의 버전은 하나도 바뀌지 않는다${
        level === "rr"
          ? ". T2 의 스냅숏은 찍을 때의 기록이라 601 은 여전히 안 끝난 트랜잭션"
          : ". T2 는 문장 사이라 쥔 스냅숏이 없다"
      }`,
    t2Last: (level: Level, snap: string, v: number) =>
      level === "rr"
        ? `T2 가 다시 읽는다. 스냅숏 ${snap} 그대로라 601 의 확정이 보이지 않는다: lp1 이 보여 여전히 ${v}`
        : `T2 가 다시 읽는다. 새 스냅숏 ${snap} 에서 601 은 확정된 트랜잭션: lp1 은 지운 쪽이 확정이라 안 보이고 lp2 가 보여 ${v}. 한 트랜잭션 안에서 값이 바뀌었다(반복 불가능한 읽기)`,
    t2Commit:
      "T2 가 확정하고 스냅숏을 놓는다. 이제 lp1 을 볼 트랜잭션이 없어 lp1 은 죽은 버전이다. 치우는 일은 VACUUM 몫(청소 시나리오)",
    rbT2Read: (snap: string, v: number) =>
      `T2 가 시작해 읽는다. 스냅숏 ${snap} 에서 601 은 아직 안 끝남: lp1 은 지우기가 안 보여 보이고, lp2 는 넣은 쪽이 안 끝나 안 보인다. ${v}`,
    rbRollback:
      "T1 이 되돌린다(ROLLBACK). pg_xact 의 601 이 되돌림으로 바뀔 뿐, lp1 의 xmax 601 과 lp2 는 페이지에 그대로 남는다. T2 는 문장 사이라 쥔 스냅숏이 없다",
    rbT2Reread: (snap: string, v: number) =>
      `T2 가 다시 읽는다. 새 스냅숏 ${snap} 에서 601 은 끝난 트랜잭션이고 pg_xact 는 되돌림: lp1 은 지우기가 없던 일이라 보이고, lp2 는 넣기가 없던 일이라 안 보인다. ${v}`,
    rbT2Commit:
      "T2 가 확정한다. 되돌린 lp2 는 누구에게도 보이지 않는 죽은 버전이고, lp1 의 xmax 601 은 0 이 아닌 채로 남지만 lp1 은 보이는 버전이다",
    vcT1Commit:
      "T1 이 확정한다. 새로 시작하는 트랜잭션에게 lp1 은 이미 지워진 버전이지만, T2 의 스냅숏에는 아직 보인다",
    vcFirst: (c: number, r: number, k: number) =>
      `VACUUM: 청소 기준은 아직 돌고 있는 트랜잭션이 쥔 가장 오래된 스냅숏의 xmin, 곧 T2 의 ${c}. lp1 을 지운 601 이 기준보다 작지 않아 누군가 아직 볼 수 있다: 지움 ${r}, 아직 못 지움 ${k}`,
    vcT2Read: (v: number) => `T2 가 다시 읽는다. VACUUM 이 lp1 을 남겨 두었으므로 여전히 ${v}`,
    vcT2Commit: "T2 가 확정하고 스냅숏을 놓는다. lp1 을 볼 수 있는 트랜잭션이 이제 없다",
    vcSecond: (c: number, r: number) =>
      `VACUUM: 이제 기준은 ${c}(돌고 있는 트랜잭션이 없어 다음 스냅숏의 xmin). lp1 을 지운 601 이 기준보다 작고 확정이라 아무도 못 본다: 지움 ${r}. 같은 페이지 안의 HOT 갱신이라 lp1 은 데이터 없는 redirect 가 되어 lp2 를 가리킨다`,
  },
  en: {
    start:
      "Starting page: one version of account A (lp1). xid 600 inserted it and committed, so xmin is 600; nobody deleted it, so xmax is 0 and t_ctid points to itself, (0,1). The next xid to hand out is 601",
    t2Begin: (level: Level, snap: string, v: number) =>
      level === "rr"
        ? `T2 starts in REPEATABLE READ and reads A. The snapshot taken at its first statement (${snap}) is used until the transaction ends. It only reads, so it gets no xid. lp1 is visible: ${v}`
        : `T2 starts in READ COMMITTED and reads A. This statement's snapshot is ${snap} (xids up to 600 have finished). It only reads, so it gets no xid. lp1 is visible: ${v}`,
    t1Update: (value: number, note: string) =>
      `T1 sets A to ${value}. At its first write it gets xid 601. Nothing changes in place: 601 goes into lp1's xmax and a new version lp2 (xmin 601) is written. lp1's t_ctid is now (0,2)${note}`,
    noteBetween: ". T2 is between statements and holds no snapshot",
    noteHeld:
      ". In T2's snapshot 601 is at or above xmax, so it has not finished: lp1 is visible and lp2 is not",
    noteNotStarted: ". T2 has not started yet",
    t2Reread: (level: Level, snap: string, v: number) =>
      level === "rr"
        ? `T2 reads again. Same snapshot ${snap}, same verdicts: ${v}`
        : `T2 reads again. A new statement takes a new snapshot, but 601 is still running, so it is ${snap} again. The deleter 601 has not finished, so lp1 is visible: ${v}`,
    t1Commit: (level: Level) =>
      `T1 commits. Only 601 in pg_xact turns committed; no version on the page changes${
        level === "rr"
          ? ". T2's snapshot records the moment it was taken, so 601 still counts as unfinished"
          : ". T2 is between statements and holds no snapshot"
      }`,
    t2Last: (level: Level, snap: string, v: number) =>
      level === "rr"
        ? `T2 reads again. The snapshot is still ${snap}, so the commit of 601 is not visible: lp1 is visible and the value is still ${v}`
        : `T2 reads again. In the new snapshot (${snap}) 601 is a committed transaction: lp1's deleter committed so it is hidden, and lp2 is visible: ${v}. The value changed inside one transaction (a non-repeatable read)`,
    t2Commit:
      "T2 commits and drops its snapshot. No transaction can see lp1 any more, so it is a dead version. Removing it is VACUUM's job (the cleanup scenario)",
    rbT2Read: (snap: string, v: number) =>
      `T2 starts and reads. In its snapshot (${snap}) 601 has not finished: lp1 is visible because its delete is not visible yet, and lp2 is hidden because its inserter has not finished. ${v}`,
    rbRollback:
      "T1 rolls back. Only 601 in pg_xact turns aborted; lp1's xmax 601 and lp2 stay on the page. T2 is between statements and holds no snapshot",
    rbT2Reread: (snap: string, v: number) =>
      `T2 reads again. In the new snapshot (${snap}) 601 has finished and pg_xact says aborted: lp1 is visible because its delete never happened, and lp2 is hidden because its insert never happened. ${v}`,
    rbT2Commit:
      "T2 commits. The rolled-back lp2 is a dead version nobody can see, and lp1 keeps a non-zero xmax of 601 yet is the visible version",
    vcT1Commit:
      "T1 commits. To a transaction starting now lp1 is already deleted, but T2's snapshot still sees it",
    vcFirst: (c: number, r: number, k: number) =>
      `VACUUM: the cutoff is the xmin of the oldest snapshot still held by a running transaction, T2's ${c}. The deleter 601 is not below the cutoff, so someone may still see lp1: removed ${r}, not yet removable ${k}`,
    vcT2Read: (v: number) => `T2 reads again. VACUUM left lp1 alone, so it is still ${v}`,
    vcT2Commit: "T2 commits and drops its snapshot. No transaction can see lp1 any more",
    vcSecond: (c: number, r: number) =>
      `VACUUM: the cutoff is now ${c} (no transaction is running, so the xmin of the next snapshot). The deleter 601 is below the cutoff and committed, so nobody can see lp1: removed ${r}. It was a HOT update within the page, so lp1 becomes a redirect with no data that points to lp2`,
  },
} as const;

const SQL = {
  begin: (level: Level) => `BEGIN ISOLATION LEVEL ${LEVEL_NAME[level]};`,
  select: "SELECT balance FROM accounts WHERE id = 'A';",
  update: (v: number) => `UPDATE accounts SET balance = ${v} WHERE id = 'A';`,
};

/** 페이지 칸 글자 (달라진 칸 찾기에 쓴다) */
function pageCells(page: readonly Line[], locale: Locale): Map<string, string> {
  const m = new Map<string, string>();
  for (const l of page) {
    if (l.kind === "redirect") {
      m.set(`${l.lp}:redirect`, MVCC_TEXT[locale].redirect(l.to));
      continue;
    }
    m.set(`${l.lp}:xmin`, String(l.xmin));
    m.set(`${l.lp}:xmax`, String(l.xmax));
    m.set(`${l.lp}:ctid`, ctidText(l.next));
    m.set(`${l.lp}:value`, String(l.value));
  }
  return m;
}

class Sim {
  page: Line[] = [{ lp: 1, kind: "normal", xmin: 600, xmax: 0, next: 1, value: 100 }];
  xact = new Map<number, XactStatus>([[600, "committed"]]);
  nextXid = 601;
  t1Xid: number | null = null;
  status: { 1: TxStatus; 2: TxStatus } = { 1: "idle", 2: "idle" };
  snapshot: Snapshot | null = null;
  snapNote: SnapNote = "none";
  frames: Frame<MvccState>[] = [];
  private prevCells = new Map<string, string>();
  private prevXact = new Map<number, XactStatus>();

  constructor(
    readonly scenario: MvccScenario,
    readonly level: Level,
    readonly locale: Locale,
  ) {
    this.prevCells = pageCells(this.page, locale);
    this.prevXact = new Map(this.xact);
  }

  /** 지금 찍는 스냅숏: 끝난 xid 가운데 가장 큰 것 + 1, 돌고 있는 xid 목록 */
  takeSnapshot(): Snapshot {
    const finished = [...this.xact].filter(([, s]) => s !== "running").map(([x]) => x);
    const xmax = Math.max(...finished) + 1;
    const xip = [...this.xact]
      .filter(([x, s]) => s === "running" && x < xmax)
      .map(([x]) => x)
      .sort((a, b) => a - b);
    return { xmin: xip.length ? xip[0] : xmax, xmax, xip };
  }

  update(value: number) {
    if (this.t1Xid === null) {
      this.t1Xid = this.nextXid++;
      this.xact.set(this.t1Xid, "running");
    }
    const live = this.page.find(
      (l): l is Version =>
        l.kind === "normal" && (l.xmax === 0 || this.xact.get(l.xmax) === "aborted"),
    )!;
    const lp = this.page.length + 1;
    live.xmax = this.t1Xid;
    live.next = lp;
    this.page.push({ lp, kind: "normal", xmin: this.t1Xid, xmax: 0, next: lp, value });
  }

  read(): number {
    const v = this.page.find(
      (l): l is Version => l.kind === "normal" && judge(l, this.snapshot!, this.xact).visible,
    )!;
    return v.value;
  }

  /** 청소 기준: 돌고 있는 트랜잭션이 쥔 스냅숏의 xmin, 없으면 다음 스냅숏의 xmin */
  vacuum(): { cutoff: number; removed: number; kept: number } {
    const held = this.status[2] === "running" && this.snapshot ? [this.snapshot.xmin] : [];
    const cutoff = held.length ? Math.min(...held) : this.takeSnapshot().xmin;
    let removed = 0;
    let kept = 0;
    this.page = this.page.map((l) => {
      if (l.kind !== "normal" || l.xmax === 0 || this.xact.get(l.xmax) !== "committed") return l;
      if (l.xmax < cutoff) {
        removed++;
        return { lp: l.lp, kind: "redirect", to: l.next };
      }
      kept++;
      return l;
    });
    return { cutoff, removed, kept };
  }

  push(actor: MvccState["actor"], sql: string[], result: Result | null, caption: string) {
    const cells = pageCells(this.page, this.locale);
    const changed = [...cells].filter(([k, v]) => this.prevCells.get(k) !== v).map(([k]) => k);
    for (const [x, s] of this.xact) if (this.prevXact.get(x) !== s) changed.push(`xact:${x}`);
    this.prevCells = cells;
    this.prevXact = new Map(this.xact);
    const snap = this.snapshot;
    this.frames.push({
      state: {
        scenario: this.scenario,
        level: this.level,
        page: this.page.map((l) => ({ ...l })),
        xact: [...this.xact],
        status: { ...this.status },
        snapshot: snap ? { ...snap, xip: [...snap.xip] } : null,
        snapNote: this.snapNote,
        verdicts: this.page.map((l) =>
          l.kind === "normal" && snap ? judge(l, snap, this.xact) : null,
        ),
        actor,
        sql,
        result,
        changed: this.frames.length === 0 ? [] : changed,
      },
      caption,
    });
  }

  /** T2 의 한 문장: RC 는 문장마다 새로 찍고, RR 은 첫 문장에서 찍은 것을 쥔다 */
  t2Statement() {
    if (this.level === "rc" || this.snapshot === null) this.snapshot = this.takeSnapshot();
    this.snapNote = "held";
  }
  /** T2 의 문장이 끝난 뒤: RC 는 스냅숏을 놓는다 */
  t2Idle() {
    if (this.level === "rc" && this.status[2] === "running") {
      this.snapshot = null;
      this.snapNote = "between";
    }
  }
}

export function mvccFrames(
  scenario: MvccScenario,
  level: Level,
  locale: Locale,
): Frame<MvccState>[] {
  const c = CAPTIONS[locale];
  const sim = new Sim(scenario, level, locale);
  const snap = () => snapText(sim.snapshot!);
  sim.push(null, [], null, c.start);

  const t2Begin = () => {
    sim.status[2] = "running";
    sim.t2Statement();
    const v = sim.read();
    sim.push(
      "T2",
      [SQL.begin(level), SQL.select],
      { kind: "read", value: v },
      c.t2Begin(level, snap(), v),
    );
  };
  const t2Read = (caption: (snap: string, v: number) => string) => {
    sim.t2Statement();
    const v = sim.read();
    sim.push("T2", [SQL.select], { kind: "read", value: v }, caption(snap(), v));
  };
  const t1Update = (value: number) => {
    sim.t2Idle();
    sim.status[1] = "running";
    sim.update(value);
    const note =
      sim.status[2] === "idle" ? c.noteNotStarted : sim.snapshot ? c.noteHeld : c.noteBetween;
    sim.push("T1", ["BEGIN;", SQL.update(value)], null, c.t1Update(value, note));
  };
  const t1End = (commit: boolean, caption: string) => {
    sim.t2Idle();
    sim.status[1] = commit ? "committed" : "aborted";
    sim.xact.set(sim.t1Xid!, commit ? "committed" : "aborted");
    sim.push("T1", [commit ? "COMMIT;" : "ROLLBACK;"], null, caption);
  };
  const t2Commit = (caption: string) => {
    sim.status[2] = "committed";
    sim.snapshot = null;
    sim.snapNote = "ended";
    sim.push("T2", ["COMMIT;"], null, caption);
  };
  const vacuum = (caption: (r: { cutoff: number; removed: number; kept: number }) => string) => {
    sim.t2Idle();
    const r = sim.vacuum();
    sim.push("VACUUM", ["VACUUM accounts;"], { kind: "vacuum", ...r }, caption(r));
  };

  if (scenario === "update") {
    t2Begin();
    t1Update(150);
    t2Read((s, v) => c.t2Reread(level, s, v));
    t1End(true, c.t1Commit(level));
    t2Read((s, v) => c.t2Last(level, s, v));
    t2Commit(c.t2Commit);
  } else if (scenario === "rollback") {
    t1Update(999);
    t2Begin();
    const last = sim.frames[sim.frames.length - 1];
    const read = last.state.result;
    last.caption = c.rbT2Read(snap(), read?.kind === "read" ? read.value : 0);
    t1End(false, c.rbRollback);
    t2Read(c.rbT2Reread);
    t2Commit(c.rbT2Commit);
  } else {
    t2Begin();
    t1Update(150);
    t1End(true, c.vcT1Commit);
    vacuum((r) => c.vcFirst(r.cutoff, r.removed, r.kept));
    t2Read((_, v) => c.vcT2Read(v));
    t2Commit(c.vcT2Commit);
    vacuum((r) => c.vcSecond(r.cutoff, r.removed));
  }
  return sim.frames;
}
