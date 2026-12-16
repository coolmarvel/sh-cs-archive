// 복제와 WAL 보내기 장면의 엔진 (DB-008). 주 서버 하나와 물리 대기 서버 하나의 스트리밍 복제를 작은 입력으로 돌린다.
// 주 서버는 WAL 기록을 넣고(insert) 내리고(flush), walsender 는 내린 WAL 을 WALData('w') 로 보내며, 대기 서버의 walreceiver 는
// 받은 WAL 을 쓰고(write) 내리고(flush) 상태 보고('r': write, flush, apply 위치)를 돌려준다. startup 프로세스는 내린 WAL 을 차례로
// 다시 하고(replay), COMMIT 기록을 다시 한 순간 그 트랜잭션의 변경이 대기 서버의 질의에 보인다. 주 서버의 커밋은 synchronous_commit
// 단계에 따라 자기 flush 만, 또는 보고된 write, flush, replay 위치가 커밋 기록 끝에 닿을 때까지 기다린다(PostgreSQL 19 문서 26.2.8, 19.5.1).
// 기록 크기와 위치는 PostgreSQL 19.0 실험(lab/e2, e3, e4, e10)의 pg_waldump 와 위치 함수 값이다. 기록 길이는 8바이트로 맞춘다.
// 자바로 치면 Sim 은 두 서버와 그 사이 소켓을 흉내 낸 작은 상태 기계이고, 시나리오 함수는 그 위에서 도는 테스트 스크립트다.
import type { Locale } from "@/lib/i18n/config";
import type { Frame } from "@/lib/player/player";

export const SCENARIOS = ["async", "sync", "down", "failover"] as const;
export type ReplScenario = (typeof SCENARIOS)[number];

export const SCENARIO_LABELS: Record<Locale, Record<ReplScenario, string>> = {
  ko: {
    async: "비동기와 WAIT FOR LSN",
    sync: "동기 커밋 단계",
    down: "동기 대기 서버가 멈추면",
    failover: "승격과 타임라인",
  },
  en: {
    async: "Async and WAIT FOR LSN",
    sync: "Synchronous commit levels",
    down: "Sync standby goes down",
    failover: "Promotion and timelines",
  },
};

export type Level = "local" | "remote_write" | "on" | "remote_apply";
export const LEVELS = ["remote_write", "on", "remote_apply"] as const;

/** PostgreSQL 19 의 LSN 표기: 위 32비트 / 아래 32비트를 8자리 16진수로 */
export function fmtLsn(n: number): string {
  const hi = Math.floor(n / 2 ** 32);
  const lo = n % 2 ** 32;
  return `${hi.toString(16).toUpperCase()}/${lo.toString(16).toUpperCase().padStart(8, "0")}`;
}
export function parseLsn(s: string): number {
  const [hi, lo] = s.split("/");
  return parseInt(hi, 16) * 2 ** 32 + parseInt(lo, 16);
}

/** pg_size_pretty 처럼: 10 kB 미만은 bytes, 10 MB 미만은 kB */
export function sizeText(bytes: number): string {
  if (bytes < 10 * 1024) return `${bytes} bytes`;
  if (bytes < 10 * 1024 * 1024) return `${Math.round(bytes / 1024)} kB`;
  return `${Math.round(bytes / 1024 / 1024)} MB`;
}

/** 화면의 WAL 기록 한 줄. 주 서버 쪽은 inserted(아직 안 내림) 또는 flushed, 대기 서버 쪽은 written, flushed, replayed */
export type RecState = "inserted" | "written" | "flushed" | "replayed";
export interface WalView {
  lsn: string;
  end: string;
  desc: string;
  state: RecState;
}

export type Role = "primary" | "standby" | "down" | "stopped";
export interface ServerView {
  /** cluster_name: 왼쪽은 처음 주 서버 primary, 오른쪽은 대기 서버 standby1 */
  name: "primary" | "standby1";
  role: Role;
  tl: number;
  /** 주 서버(또는 승격한 서버): insert, flush. 대기 서버: write, flush, replay */
  pos: { label: "insert" | "write" | "flush" | "replay"; lsn: string }[];
  /** 새 질의가 보는 accounts 행 (id, balance) */
  rows: [number, number][];
  /** 최근 WAL 기록 (최대 3개, 오래된 것이 위) */
  wal: WalView[];
}

export type Tone = "active" | "waiting" | "committed" | "error" | "plain";
export interface ReplState {
  scenario: ReplScenario;
  primary: ServerView;
  standby: ServerView;
  /** 두 서버 사이에 지금 오가는 것: w 는 WALData, r 은 상태 보고, lost 는 소켓에 썼지만 끊긴 선에서 사라진 w, cut 은 끊김만.
   *  from 은 보내는 서버 (옛 주 서버가 새 주 서버를 따를 때만 standby1 에서 primary 로 w 가 간다) */
  link: { kind: "w" | "r" | "lost" | "cut"; from: "primary" | "standby1"; detail: string } | null;
  /** 앱이 지금 보낸 명령과 그 결과 칩 */
  client: { op: string; chip: { label: string; tone: Tone } | null };
  /** 앱이나 다른 세션이 읽은 값. stale 이면 방금 커밋한 값이 아직 안 보인다 */
  read: { where: "standby" | "primary"; text: string; stale: boolean } | null;
  /** 주 서버에서 본 pg_stat_replication 한 줄 (대기 서버가 붙어 있지 않거나 주 서버가 죽었으면 null) */
  repl: {
    state: "streaming" | "catchup";
    sync: "async" | "sync" | "potential";
    sent: string;
    write: string;
    flush: string;
    replay: string;
  } | null;
  /** 주 서버의 복제 슬롯 standby1 (주 서버가 죽었으면 null) */
  slot: { active: boolean; restart: string; retained: string } | null;
  /** 같은 커밋을 그 단계로 했다면 이미 돌아왔을지 (동기 시나리오만) */
  levels: Record<(typeof LEVELS)[number], boolean> | null;
  /** 승격한 서버의 00000002.history 한 줄 */
  history: string | null;
  /** 이번 단계에 바뀐 칸: p:<위치>, s:<위치>, p:rows, s:rows, p:role, s:role, pw:<lsn>, sw:<lsn>, repl, slot, levels, history, read, client */
  changed: string[];
}

interface Rec {
  lsn: number;
  end: number;
  desc: string;
  xid: number;
  commit: boolean;
  /** COMMIT 기록에만: 이 트랜잭션이 보이게 하는 변경 (id, balance) */
  effect: [number, number][];
}

interface Waiter {
  xid: number;
  commitEnd: number;
  level: Level;
}

/** WAL 기록 크기 (8바이트로 맞춘 값). 실험 pg_waldump 의 len 값: COMMIT 34, HOT_UPDATE 71, Heap INSERT 63, Btree INSERT_LEAF 64,
 *  FPI_FOR_HINT 109, RUNNING_XACTS 50, END_OF_RECOVERY 50, CHECKPOINT_REDO 30, CHECKPOINT_SHUTDOWN 122 */
export const REC = {
  commit: 40,
  hotUpdate: 72,
  heapInsert: 64,
  insertLeaf: 64,
  fpiForHint: 112,
  runningXacts: 56,
  endOfRecovery: 56,
  checkpointRedo: 32,
  checkpointShutdown: 128,
} as const;

/** 두 서버와 그 사이의 소켓. 시나리오 함수가 이 메서드들을 차례로 부른다 */
export class Sim {
  /** 주 서버(타임라인 1)의 WAL */
  log: Rec[] = [];
  /** 승격한 서버가 타임라인 2 에 새로 쓴 WAL */
  newLog: Rec[] = [];
  pInsert: number;
  pFlush: number;
  sent: number;
  sWrite: number;
  sFlush: number;
  sReplay: number;
  /** 대기 서버가 보고해 주 서버가 아는 위치 (pg_stat_replication 의 write_lsn, flush_lsn, replay_lsn) */
  rWrite: number;
  rFlush: number;
  rReplay: number;
  slotRestart: number;
  pRows = new Map<number, number>();
  sRows = new Map<number, number>();
  /** 동기 복제를 기다리는 커밋 (다른 세션에는 아직 안 보인다) */
  waiters: Waiter[] = [];
  syncNames = "";
  /** walsender 와 walreceiver 가 이어져 있나 (네트워크가 끊겨도 주 서버는 한동안 모른다) */
  attached = true;
  linkCut = false;
  catchingUp = false;
  /** 왼쪽 서버(처음 주 서버)의 지금 역할. 죽은 뒤 다시 켜지면 primary, 새 주 서버를 따르게 하면 standby */
  primaryRole: "primary" | "down" | "standby" = "primary";
  /** 한 번이라도 죽었으면 슬롯과 pg_stat_replication 을 더 보이지 않는다 */
  crashed = false;
  standbyRole: "standby" | "primary" | "stopped" = "standby";
  pTl = 1;
  sTl = 1;
  switchPoint = 0;
  historyLine: string | null = null;
  private xid = 700;
  private pending = new Map<number, [number, number][]>();

  constructor(base: number, rows: [number, number][]) {
    this.pInsert = this.pFlush = this.sent = base;
    this.sWrite = this.sFlush = this.sReplay = base;
    this.rWrite = this.rFlush = this.rReplay = this.slotRestart = base;
    for (const [id, b] of rows) {
      this.pRows.set(id, b);
      this.sRows.set(id, b);
    }
  }

  /** pg_stat_replication 의 sync_state: 이름이 목록에 있고 streaming 이어야 sync, 따라잡는 중이면 potential */
  get syncState(): "async" | "sync" | "potential" {
    if (this.syncNames !== "standby1") return "async";
    return this.catchingUp ? "potential" : "sync";
  }
  private get syncStandbyOk(): boolean {
    return this.attached && this.live && this.syncState === "sync";
  }

  /** walsender 와 walreceiver 가 붙어 있고 주 서버가 살아 있나 */
  get live(): boolean {
    return this.attached && !this.crashed && this.standbyRole === "standby";
  }

  private add(
    desc: string,
    size: number,
    xid: number,
    commit: boolean,
    effect: [number, number][] = [],
  ) {
    const r: Rec = { lsn: this.pInsert, end: this.pInsert + size, desc, xid, commit, effect };
    this.log.push(r);
    this.pInsert = r.end;
    return r;
  }

  /** 트랜잭션 하나의 변경 기록을 넣는다 (아직 내리지 않음). 돌려준 xid 로 커밋한다 */
  change(parts: [string, number][], effect: [number, number][]): number {
    const xid = ++this.xid;
    for (const [desc, size] of parts) this.add(desc, size, xid, false);
    this.pending.set(xid, effect);
    return xid;
  }

  /** COMMIT 기록을 넣고 자기 WAL 을 내린다. 동기 대기가 필요하면 기다리는 목록에 넣고 변경을 다른 세션에서 숨긴다 */
  commit(xid: number, level: Level): "committed" | "waiting" {
    const effect = this.pending.get(xid) ?? [];
    this.pending.delete(xid);
    const c = this.add("COMMIT", REC.commit, xid, true, effect);
    this.pFlush = this.pInsert;
    if (this.syncNames === "" || level === "local") {
      this.apply(this.pRows, effect);
      return "committed";
    }
    this.waiters.push({ xid, commitEnd: c.end, level });
    this.release();
    return this.waiters.some((w) => w.xid === xid) ? "waiting" : "committed";
  }

  /** 트랜잭션에 속하지 않는 기록 (서버가 스스로 쓴다). 아직 내리지 않는다 */
  background(desc: string, size: number) {
    this.add(desc, size, 0, false);
  }

  /** 끝 위치를 주는 큰 트랜잭션 (CREATE TABLE AS). synchronous_commit = local 로 커밋한다 */
  bulk(desc: string, end: number) {
    const xid = ++this.xid;
    this.add(desc, end - REC.commit - this.pInsert, xid, false);
    this.add("COMMIT", REC.commit, xid, true);
    this.pFlush = this.pInsert;
  }

  private apply(rows: Map<number, number>, effect: [number, number][]) {
    for (const [id, b] of effect) rows.set(id, b);
  }

  /** 보고된 위치로 기다리는 커밋을 놓아 준다. 놓인 커밋의 변경은 그때 다른 세션에 보인다 */
  private release() {
    this.waiters = this.waiters.filter((w) => {
      const at =
        w.level === "remote_write" ? this.rWrite : w.level === "on" ? this.rFlush : this.rReplay;
      if (this.syncStandbyOk && at >= w.commitEnd) {
        this.reveal(w.xid);
        return false;
      }
      return true;
    });
  }

  private reveal(xid: number) {
    const c = this.log.find((r) => r.xid === xid && r.commit);
    if (c) this.apply(this.pRows, c.effect);
  }

  /** 기다림을 취소한다(pg_cancel_backend). 로컬에서는 이미 커밋돼 있으므로 변경이 다른 세션에 보이게 된다 */
  cancelWait(xid: number) {
    this.waiters = this.waiters.filter((w) => w.xid !== xid);
    this.reveal(xid);
  }

  /** walsender: 주 서버가 내린 WAL 가운데 아직 안 보낸 것을 WALData 하나로 소켓에 쓴다. 선이 끊겼으면 lost */
  send(): { start: number; end: number; lost: boolean } | null {
    if (!this.live || this.sent >= this.pFlush) return null;
    const m = { start: this.sent, end: this.pFlush, lost: this.linkCut };
    this.sent = this.pFlush;
    return m;
  }

  /** walreceiver: 받은 WAL 을 운영체제에 쓴다 */
  recvWrite(m: { end: number }) {
    this.sWrite = Math.max(this.sWrite, m.end);
  }
  /** walreceiver: 쓴 WAL 을 디스크에 내린다 */
  recvFlush() {
    this.sFlush = this.sWrite;
  }
  /** startup 프로세스: 내린 WAL 을 차례로 다시 한다. COMMIT 기록을 다시 하면 그 트랜잭션의 변경이 보인다 */
  replay() {
    for (const r of this.log) {
      if (r.lsn < this.sReplay || r.end > this.sFlush) continue;
      if (r.commit) this.apply(this.sRows, r.effect);
      this.sReplay = r.end;
    }
  }
  /** 상태 보고 r 에 실을 대기 서버의 위치 */
  reply() {
    return { write: this.sWrite, flush: this.sFlush, apply: this.sReplay };
  }
  /** 주 서버가 상태 보고를 받는다. pg_stat_replication 과 슬롯이 움직이고 기다리는 커밋을 놓는다 */
  receiveReply(r: { write: number; flush: number; apply: number }) {
    this.rWrite = r.write;
    this.rFlush = r.flush;
    this.rReplay = r.apply;
    this.slotRestart = Math.max(this.slotRestart, r.flush);
    if (this.catchingUp && this.sent >= this.pFlush) this.catchingUp = false;
    this.release();
  }

  stopStandby() {
    this.attached = false;
    this.standbyRole = "stopped";
  }
  /** 다시 켜진 대기 서버가 START_REPLICATION SLOT standby1 로 자기가 내린 곳부터 다시 받는다 */
  /** 다시 켜진 대기 서버가 START_REPLICATION SLOT standby1 로 다시 받기 시작한다. 실험에서 walreceiver 는 자기가 내린 곳이 든
   *  WAL 세그먼트(16MB)의 처음부터 청했다 ("started streaming WAL from primary at 0/03000000") */
  startStandby(): number {
    this.standbyRole = "standby";
    this.attached = true;
    this.catchingUp = true;
    const seg = 16 * 1024 * 1024;
    this.sent = Math.floor(this.sFlush / seg) * seg;
    return this.sent;
  }
  /** 큰 따라잡기는 기록 하나하나 대신 실험에서 본 pg_stat_replication 한 줄을 그대로 놓는다. 대기 서버의 위치는 보고된 값으로 본다 */
  observe(row: {
    state: "catchup" | "streaming";
    sent: number;
    write: number;
    flush: number;
    replay: number;
  }) {
    this.catchingUp = row.state === "catchup";
    this.sent = row.sent;
    this.sWrite = this.rWrite = row.write;
    this.sFlush = this.rFlush = row.flush;
    for (const r of this.log)
      if (r.commit && r.end > this.sReplay && r.end <= row.replay) this.apply(this.sRows, r.effect);
    this.sReplay = this.rReplay = row.replay;
    this.slotRestart = Math.max(this.slotRestart, row.flush);
    this.release();
  }
  cutLink() {
    this.linkCut = true;
  }
  crashPrimary() {
    this.primaryRole = "down";
    this.crashed = true;
    this.attached = false;
  }
  /** 옛 주 서버가 다시 켜진다: 자기 WAL 로 복구를 마치고 CHECKPOINT_SHUTDOWN 뒤 쓰기를 받는다. 기록은 [이름, 끝 위치] */
  /** 옛 주 서버가 다시 켜졌다. 슬롯 standby1 은 남아 있지만 restart_lsn 은 마지막 체크포인트에 저장해 둔 값으로 돌아가 있었다 (실험 16) */
  oldUp = false;
  restartOld(recs: [string, number][], role: "primary" | "standby") {
    this.primaryRole = role;
    this.oldUp = true;
    this.slotRestart = OLD_SLOT_RESTART;
    for (const [desc, end] of recs) this.add(desc, end - this.pInsert, 0, false);
    this.pFlush = this.pInsert;
  }
  /** pg_promote(): 받은 WAL 을 다 다시 하고, 그 끝에서 타임라인 2 를 시작해 END_OF_RECOVERY 와 CHECKPOINT_REDO 를 쓴다 */
  promote(): number {
    this.replay();
    const at = this.sReplay;
    this.switchPoint = at;
    this.sTl = this.pTl + 1;
    this.standbyRole = "primary";
    this.historyLine = `${this.pTl}\t${fmtLsn(at)}\tno recovery target specified`;
    this.writeNew([
      ["END_OF_RECOVERY", REC.endOfRecovery],
      ["CHECKPOINT_REDO", REC.checkpointRedo],
    ]);
    return at;
  }
  /** 승격한 서버에 바로 쓰고 커밋한다 (크기는 실험의 pg_waldump 값) */
  writeNew(parts: [string, number][], effect: [number, number][] = []) {
    for (const [desc, size] of parts) {
      const lsn = this.sReplay;
      this.newLog.push({ lsn, end: lsn + size, desc, xid: 0, commit: false, effect: [] });
      this.sWrite = this.sFlush = this.sReplay = lsn + size;
    }
    this.apply(this.sRows, effect);
  }
}

// ---------------------------------------------------------------- 프레임 만들기

type Captions = Record<Locale, string>;
const rowsOf = (m: Map<number, number>): [number, number][] =>
  [...m.entries()].sort((a, b) => a[0] - b[0]);

/** 결과 칩 문구 */
type ChipKey = "running" | "waiting" | "committed" | "success" | "warning" | "error";
const CHIP: Record<Locale, Record<ChipKey, string>> = {
  ko: {
    running: "실행 중",
    waiting: "기다림",
    committed: "커밋됨",
    success: "success",
    warning: "WARNING",
    error: "따라가지 못함",
  },
  en: {
    running: "running",
    waiting: "waiting",
    committed: "committed",
    success: "success",
    warning: "WARNING",
    error: "cannot follow",
  },
};
const TONE: Record<ChipKey, Tone> = {
  running: "active",
  waiting: "waiting",
  committed: "committed",
  success: "committed",
  warning: "waiting",
  error: "error",
};

interface Extra {
  link?: ReplState["link"];
  /** 앱 명령 (언어별이면 객체) 과 결과 칩 */
  op?: string | Captions;
  chip?: ChipKey | { label: string; tone: Tone };
  read?: ReplState["read"];
  levels?: ReplState["levels"];
  /** 옛 주 서버가 다시 켜진 뒤 그 서버가 보는 행 (승격 시나리오 끝) */
  oldRows?: [number, number][];
}

function walTail(sim: Sim, side: "p" | "s"): WalView[] {
  let recs: { r: Rec; state: RecState }[];
  if (side === "p") {
    const done: RecState = sim.primaryRole === "standby" ? "replayed" : "flushed";
    recs = sim.log.map((r) => ({ r, state: r.end <= sim.pFlush ? done : "inserted" }));
  } else if (sim.standbyRole === "primary") {
    recs = [
      ...sim.log
        .filter((r) => r.end <= sim.switchPoint)
        .map((r) => ({ r, state: "replayed" as RecState })),
      ...sim.newLog.map((r) => ({ r, state: "flushed" as RecState })),
    ];
  } else {
    recs = sim.log
      .filter((r) => r.end <= sim.sWrite)
      .map((r) => ({
        r,
        state: (r.end <= sim.sReplay
          ? "replayed"
          : r.end <= sim.sFlush
            ? "flushed"
            : "written") as RecState,
      }));
  }
  return recs
    .slice(-3)
    .map(({ r, state }) => ({ lsn: fmtLsn(r.lsn), end: fmtLsn(r.end), desc: r.desc, state }));
}

function snapshot(sim: Sim, scenario: ReplScenario, locale: Locale, x: Extra): ReplState {
  const L = fmtLsn;
  const live = sim.live;
  const chip =
    x.chip === undefined
      ? null
      : typeof x.chip === "string"
        ? { label: CHIP[locale][x.chip], tone: TONE[x.chip] }
        : x.chip;
  return {
    scenario,
    primary: {
      name: "primary",
      role: sim.primaryRole,
      tl: sim.pTl,
      pos:
        sim.primaryRole === "standby"
          ? [{ label: "replay", lsn: L(sim.pFlush) }]
          : sim.crashed && sim.primaryRole === "primary"
            ? [{ label: "insert", lsn: L(sim.pInsert) }]
            : [
                { label: "insert", lsn: L(sim.pInsert) },
                { label: "flush", lsn: L(sim.pFlush) },
              ],
      rows: x.oldRows ?? rowsOf(sim.pRows),
      wal: walTail(sim, "p"),
    },
    standby: {
      name: "standby1",
      role: sim.standbyRole,
      tl: sim.sTl,
      pos:
        sim.standbyRole === "primary"
          ? [
              { label: "insert", lsn: L(sim.sReplay) },
              { label: "flush", lsn: L(sim.sFlush) },
            ]
          : [
              { label: "write", lsn: L(sim.sWrite) },
              { label: "flush", lsn: L(sim.sFlush) },
              { label: "replay", lsn: L(sim.sReplay) },
            ],
      rows: rowsOf(sim.sRows),
      wal: walTail(sim, "s"),
    },
    link:
      x.link ?? (sim.linkCut && !sim.crashed ? { kind: "cut", from: "primary", detail: "" } : null),
    client: { op: x.op === undefined ? "" : typeof x.op === "string" ? x.op : x.op[locale], chip },
    read: x.read ?? null,
    repl: live
      ? {
          state: sim.catchingUp ? "catchup" : "streaming",
          sync: sim.syncState,
          sent: L(sim.sent),
          write: L(sim.rWrite),
          flush: L(sim.rFlush),
          replay: L(sim.rReplay),
        }
      : null,
    slot:
      sim.crashed && !sim.oldUp
        ? null
        : {
            active: live,
            restart: L(sim.slotRestart),
            retained: sizeText(sim.pInsert - sim.slotRestart),
          },
    levels: x.levels ?? null,
    history: sim.historyLine,
    changed: [],
  };
}

/** 앞 프레임과 달라진 칸 */
function diff(a: ReplState | null, b: ReplState): string[] {
  if (!a) return [];
  const out: string[] = [];
  for (const side of ["primary", "standby"] as const) {
    const k = side === "primary" ? "p" : "s";
    const before = new Map(a[side].pos.map((p) => [p.label, p.lsn]));
    for (const p of b[side].pos) if (before.get(p.label) !== p.lsn) out.push(`${k}:${p.label}`);
    if (JSON.stringify(a[side].rows) !== JSON.stringify(b[side].rows)) out.push(`${k}:rows`);
    if (a[side].role !== b[side].role || a[side].tl !== b[side].tl) out.push(`${k}:role`);
    const seen = new Set(a[side].wal.map((w) => `${w.lsn}${w.state}`));
    for (const w of b[side].wal) if (!seen.has(`${w.lsn}${w.state}`)) out.push(`${k}w:${w.lsn}`);
  }
  if (b.repl && JSON.stringify(a.repl) !== JSON.stringify(b.repl)) out.push("repl");
  if (b.slot && JSON.stringify(a.slot) !== JSON.stringify(b.slot)) out.push("slot");
  if (JSON.stringify(a.levels) !== JSON.stringify(b.levels)) out.push("levels");
  if (a.history !== b.history) out.push("history");
  if (b.read && JSON.stringify(a.read) !== JSON.stringify(b.read)) out.push("read");
  if (b.client.op && JSON.stringify(a.client) !== JSON.stringify(b.client)) out.push("client");
  return out;
}

class Recorder {
  frames: Frame<ReplState>[] = [];
  private prev: ReplState | null = null;
  constructor(
    readonly sim: Sim,
    readonly scenario: ReplScenario,
    readonly locale: Locale,
  ) {}
  push(caption: Captions, x: Extra = {}) {
    const s = snapshot(this.sim, this.scenario, this.locale, x);
    s.changed = diff(this.prev, s);
    this.frames.push({ state: s, caption: caption[this.locale] });
    this.prev = s;
  }
}

const wDetail = (m: { start: number; end: number }) => `${fmtLsn(m.start)} .. ${fmtLsn(m.end)}`;
const rDetail = (r: { write: number; flush: number; apply: number }) =>
  `write ${fmtLsn(r.write)} flush ${fmtLsn(r.flush)} apply ${fmtLsn(r.apply)}`;
const balance = (m: Map<number, number>) => `balance = ${m.get(1)}`;

// ---------------------------------------------------------------- 시나리오 1: 비동기와 WAIT FOR LSN

/** 실험 2: 대기 서버가 0/0304E970 까지 다시 한 상태에서 UPDATE 하나가 FPI_FOR_HINT, HOT_UPDATE, COMMIT 을 써 0/0304EA50 까지 */
export const ASYNC_BASE = parseLsn("0/0304E970");

function asyncScenario(rec: Recorder) {
  const sim = rec.sim;
  const L = fmtLsn;
  rec.push({
    ko: `비동기 복제입니다(synchronous_standby_names 가 비어 있음). 두 서버 모두 ${L(ASYNC_BASE)} 까지 같고 accounts 의 id 1 은 100 입니다. pg_stat_replication 의 sync_state 는 async 입니다.`,
    en: `Asynchronous replication (synchronous_standby_names is empty). Both servers agree up to ${L(ASYNC_BASE)} and accounts id 1 is 100. sync_state in pg_stat_replication is async.`,
  });
  const x = sim.change(
    [
      ["FPI_FOR_HINT", REC.fpiForHint],
      ["HOT_UPDATE id=1", REC.hotUpdate],
    ],
    [[1, 150]],
  );
  rec.push(
    {
      ko: `앱이 주 서버에서 balance 를 150 으로 바꿉니다. 힌트 비트 때문에 남기는 페이지 사본 FPI_FOR_HINT 112바이트와 HOT_UPDATE 72바이트가 WAL 버퍼에 들어갑니다. 아직 내리지 않았으니 보낼 것도 없습니다.`,
      en: `The app sets balance to 150 on the primary. A 112-byte FPI_FOR_HINT page image, logged because of hint bits, and a 72-byte HOT_UPDATE go into the WAL buffer. Nothing is flushed yet, so there is nothing to send.`,
    },
    { op: "UPDATE accounts SET balance = 150 WHERE id = 1", chip: "running" },
  );
  sim.commit(x, "on");
  const end = sim.pFlush;
  rec.push(
    {
      ko: `COMMIT 이 40바이트 기록을 넣고 ${L(end)} 까지 주 서버 디스크에 내린 뒤 바로 돌아옵니다. 비동기라 대기 서버를 기다리지 않습니다. 슬롯은 아직 ${L(sim.slotRestart)} 부터의 ${sizeText(end - sim.slotRestart)} 를 붙잡고 있습니다.`,
      en: `COMMIT inserts a 40-byte record, flushes to the primary's disk up to ${L(end)} and returns at once. It is asynchronous, so it does not wait for the standby. The slot still holds the ${sizeText(end - sim.slotRestart)} from ${L(sim.slotRestart)}.`,
    },
    { op: "COMMIT", chip: "committed" },
  );
  rec.push(
    {
      ko: `앱이 바로 대기 서버에서 읽으면 아직 100 입니다. 대기 서버는 이 WAL 을 받지도 못했습니다. 방금 쓴 값을 못 읽는 read-your-writes 틈입니다.`,
      en: `If the app reads from the standby right away, it still gets 100. The standby has not even received this WAL. This is the read-your-writes gap.`,
    },
    {
      op: "SELECT balance FROM accounts WHERE id = 1",
      read: { where: "standby", text: balance(sim.sRows), stale: true },
    },
  );
  const wait = `WAIT FOR LSN '${L(end)}'`;
  rec.push(
    {
      ko: `그래서 앱은 커밋 뒤 주 서버의 pg_current_wal_insert_lsn() 으로 커밋 끝 위치를 받아 두고(${L(end)}), 대기 서버에 ${wait} 명령을 보냅니다. 대기 서버의 replay 가 아직 ${L(sim.sReplay)} 에 있어 기다립니다.`,
      en: `So after the commit the app takes ${L(end)} from pg_current_wal_insert_lsn() on the primary and sends ${wait} to the standby. Standby replay is still at ${L(sim.sReplay)}, so it waits.`,
    },
    { op: wait, chip: "waiting" },
  );
  const m = sim.send()!;
  rec.push(
    {
      ko: `walsender 가 내린 WAL ${L(m.start)} 부터 ${L(m.end)} 까지를 WALData 메시지로 보냅니다. pg_stat_replication 의 sent_lsn 도 ${L(m.end)} 로 올라갑니다.`,
      en: `The walsender sends the flushed WAL from ${L(m.start)} to ${L(m.end)} as a WALData message. sent_lsn in pg_stat_replication becomes ${L(m.end)}.`,
    },
    { link: { kind: "w", from: "primary", detail: wDetail(m) }, op: wait, chip: "waiting" },
  );
  sim.recvWrite(m);
  sim.recvFlush();
  const r1 = sim.reply();
  rec.push(
    {
      ko: `대기 서버의 walreceiver 가 받은 WAL 을 쓰고 디스크에 내린 뒤, write 와 flush 는 ${L(r1.flush)}, apply 는 아직 ${L(r1.apply)} 인 상태 보고를 돌려보냅니다.`,
      en: `The standby's walreceiver writes the WAL and flushes it to disk, then sends back a status update: write and flush ${L(r1.flush)}, apply still ${L(r1.apply)}.`,
    },
    { link: { kind: "r", from: "standby1", detail: rDetail(r1) }, op: wait, chip: "waiting" },
  );
  sim.receiveReply(r1);
  sim.replay();
  rec.push(
    {
      ko: `startup 프로세스가 세 기록을 다시 해 replay 가 ${L(sim.sReplay)} 에 닿습니다. COMMIT 을 다시 한 순간 대기 서버에서도 150 이 보이고 WAIT FOR LSN 이 success 를 돌려줍니다. 주 서버는 상태 보고를 받아 슬롯의 restart_lsn 을 옮겼습니다.`,
      en: `The startup process replays the three records and replay reaches ${L(sim.sReplay)}. The moment the COMMIT is replayed, 150 is visible on the standby and WAIT FOR LSN returns success. The primary got the status update and moved the slot's restart_lsn.`,
    },
    { op: wait, chip: "success" },
  );
  const r2 = sim.reply();
  sim.receiveReply(r2);
  rec.push(
    {
      ko: `이제 대기 서버에서 읽으면 150 입니다. 다음 상태 보고로 주 서버의 replay_lsn 도 ${L(r2.apply)} 로 올라 sent, write, flush, replay 네 위치가 같아졌습니다.`,
      en: `Reading on the standby now gives 150. With the next status update the primary's replay_lsn also becomes ${L(r2.apply)}, so sent, write, flush and replay are all equal.`,
    },
    {
      link: { kind: "r", from: "standby1", detail: rDetail(r2) },
      op: "SELECT balance FROM accounts WHERE id = 1",
      read: { where: "standby", text: balance(sim.sRows), stale: false },
    },
  );
}

// ---------------------------------------------------------------- 시나리오 2: 동기 커밋 단계

/** 실험 3: remote_apply 커밋이 0/0304EC80 에서 기다렸다. HOT_UPDATE 와 COMMIT 112바이트 앞인 0/0304EC10 에서 시작 */
export const SYNC_BASE = parseLsn("0/0304EC10");

function syncScenario(rec: Recorder) {
  const sim = rec.sim;
  const L = fmtLsn;
  sim.syncNames = "standby1";
  const lv = (w: boolean, o: boolean, a: boolean) => ({ remote_write: w, on: o, remote_apply: a });
  const op = "COMMIT (synchronous_commit = remote_apply)";
  rec.push(
    {
      ko: `synchronous_standby_names = 'standby1' 이라 대기 서버의 sync_state 가 sync 입니다. 앱은 synchronous_commit = remote_apply 로 커밋합니다. 아래 세 칩은 같은 커밋을 remote_write, on, remote_apply 로 했다면 이미 돌아왔을지를 보여 줍니다.`,
      en: `synchronous_standby_names = 'standby1', so the standby's sync_state is sync. The app commits with synchronous_commit = remote_apply. The three chips below show whether the same commit would already have returned under remote_write, on and remote_apply.`,
    },
    { levels: lv(false, false, false) },
  );
  const x = sim.change([["HOT_UPDATE id=1", REC.hotUpdate]], [[1, 154]]);
  sim.commit(x, "remote_apply");
  const c = sim.pFlush;
  rec.push(
    {
      ko: `UPDATE 와 COMMIT 이 ${L(c)} 까지 주 서버 디스크에 내려갔지만 커밋은 돌아오지 않고 SyncRep 을 기다립니다. 다른 세션이 주 서버에서 읽어도 아직 153 입니다. 기다리는 커밋의 변경은 다른 세션에 보이지 않습니다.`,
      en: `The UPDATE and COMMIT are flushed on the primary up to ${L(c)}, but the commit does not return; it waits on SyncRep. Another session reading on the primary still gets 153. A waiting commit's change is not visible to other sessions.`,
    },
    {
      op,
      chip: "waiting",
      read: { where: "primary", text: balance(sim.pRows), stale: true },
      levels: lv(false, false, false),
    },
  );
  const m = sim.send()!;
  rec.push(
    {
      ko: `walsender 가 ${wDetail(m)} 구간을 WALData 로 보냅니다. 동기 커밋은 적어도 두 서버 사이를 한 번 오가는 시간만큼 늦어집니다.`,
      en: `The walsender sends ${wDetail(m)} as WALData. A synchronous commit is delayed by at least one round trip between the servers.`,
    },
    {
      link: { kind: "w", from: "primary", detail: wDetail(m) },
      op,
      chip: "waiting",
      levels: lv(false, false, false),
    },
  );
  sim.recvWrite(m);
  const rw = sim.reply();
  rec.push(
    {
      ko: `walreceiver 가 받은 WAL 을 운영체제에 썼습니다. 아직 디스크에 내리지는 않았습니다. 상태 보고를 보내는데, 그 write 는 ${L(rw.write)} 입니다.`,
      en: `The walreceiver has written the WAL to the operating system but not flushed it yet. It sends a status update carrying write ${L(rw.write)}.`,
    },
    {
      link: { kind: "r", from: "standby1", detail: rDetail(rw) },
      op,
      chip: "waiting",
      levels: lv(false, false, false),
    },
  );
  sim.receiveReply(rw);
  rec.push(
    {
      ko: `주 서버의 write_lsn 이 ${L(rw.write)} 로 올랐습니다. remote_write 였다면 커밋은 여기서 돌아옵니다. 대기 서버의 PostgreSQL 이 죽어도 남지만, 대기 서버의 운영체제가 죽으면 잃을 수 있는 단계입니다.`,
      en: `The primary's write_lsn is now ${L(rw.write)}. Under remote_write the commit would return here. It survives a crash of PostgreSQL on the standby, but not a crash of the standby's operating system.`,
    },
    { op, chip: "waiting", levels: lv(true, false, false) },
  );
  sim.recvFlush();
  const rf = sim.reply();
  sim.receiveReply(rf);
  rec.push(
    {
      ko: `walreceiver 가 디스크에 내리고 flush 도 ${L(rf.flush)} 에 닿았다고 보고합니다. 기본값 on 이었다면 여기서 돌아옵니다. 두 서버의 저장 장치가 함께 망가지지 않는 한 이 커밋은 남습니다. 그러나 대기 서버의 질의는 아직 153 을 봅니다.`,
      en: `The walreceiver flushes to disk and reports flush ${L(rf.flush)}. With the default on, the commit would return here. It is not lost unless both servers' storage is corrupted. Queries on the standby, however, still see 153.`,
    },
    {
      link: { kind: "r", from: "standby1", detail: rDetail(rf) },
      op,
      chip: "waiting",
      levels: lv(true, true, false),
    },
  );
  sim.replay();
  const ra = sim.reply();
  rec.push(
    {
      ko: `startup 프로세스가 COMMIT 까지 다시 해 대기 서버에서 154 가 보입니다. remote_apply 커밋이 기다리고 있으므로 walreceiver 는 apply 가 ${L(ra.apply)} 에 닿았다고 바로 보고합니다.`,
      en: `The startup process replays through the COMMIT, and 154 is visible on the standby. Because a remote_apply commit is waiting, the walreceiver reports apply ${L(ra.apply)} right away.`,
    },
    {
      link: { kind: "r", from: "standby1", detail: rDetail(ra) },
      op,
      chip: "waiting",
      levels: lv(true, true, false),
    },
  );
  sim.receiveReply(ra);
  rec.push(
    {
      ko: `replay_lsn 이 ${L(ra.apply)} 에 닿아 커밋이 돌아오고, 그제야 주 서버의 다른 세션에도 154 가 보입니다. 이 커밋 뒤에는 대기 서버에서 읽어도 154 입니다.`,
      en: `replay_lsn reaches ${L(ra.apply)}, the commit returns, and only now do other sessions on the primary see 154. After this commit a read on the standby also sees 154.`,
    },
    {
      op,
      chip: "committed",
      read: { where: "primary", text: balance(sim.pRows), stale: false },
      levels: lv(true, true, true),
    },
  );
}

// ---------------------------------------------------------------- 시나리오 3: 동기 대기 서버가 멈추면

/** 실험 13 (한 번의 실행): 대기 서버를 멈춘 때의 위치, 300만 행 표를 만든 뒤의 위치, 다시 붙은 뒤 20ms 마다 본 pg_stat_replication */
export const DOWN_BASE = parseLsn("0/03004948");
export const DOWN_BULK_END = parseLsn("0/1FB42B40");
export const DOWN_CATCHUP = {
  sent: "0/047E0000",
  write: "0/04000000",
  flush: "0/04000000",
  replay: "0/0349FF68",
};
export const DOWN_STREAMING = {
  sent: "0/1FB42B40",
  write: "0/1FB42B40",
  flush: "0/1FB42B40",
  replay: "0/1127D830",
};
export const DOWN_CAUGHT_UP = parseLsn("0/1FEE0F20");

function downScenario(rec: Recorder) {
  const sim = rec.sim;
  const L = fmtLsn;
  const row = (state: "catchup" | "streaming", r: typeof DOWN_CATCHUP) => ({
    state,
    sent: parseLsn(r.sent),
    write: parseLsn(r.write),
    flush: parseLsn(r.flush),
    replay: parseLsn(r.replay),
  });
  sim.syncNames = "standby1";
  rec.push({
    ko: `대기 서버 standby1 이 sync 로 붙어 있고, 네 위치와 슬롯 standby1 의 restart_lsn 이 모두 ${L(DOWN_BASE)} 입니다. id 1 은 154 입니다.`,
    en: `Standby standby1 is attached as sync; all four positions and the restart_lsn of slot standby1 are ${L(DOWN_BASE)}. id 1 is 154.`,
  });
  sim.stopStandby();
  rec.push({
    ko: `대기 서버가 멈춥니다. pg_stat_replication 에서 줄이 사라지고, 슬롯은 active 가 f 가 되지만 restart_lsn 은 ${L(sim.slotRestart)} 에 그대로 남습니다.`,
    en: `The standby stops. Its row disappears from pg_stat_replication, and the slot turns active f but keeps restart_lsn ${L(sim.slotRestart)}.`,
  });
  const x = sim.change([["HOT_UPDATE id=1", REC.hotUpdate]], [[1, 999]]);
  sim.commit(x, "on");
  const op = "UPDATE accounts SET balance = 999 WHERE id = 1";
  rec.push(
    {
      ko: `앱이 balance 를 999 로 바꾸고 커밋합니다. 주 서버 디스크에는 ${L(sim.pFlush)} 까지 내려갔지만 동기 대기 서버가 없어 SyncRep 을 끝없이 기다립니다. 다른 세션은 아직 154 를 봅니다.`,
      en: `The app sets balance to 999 and commits. WAL is flushed on the primary up to ${L(sim.pFlush)}, but with no synchronous standby the commit waits on SyncRep with no end. Other sessions still see 154.`,
    },
    { op, chip: "waiting", read: { where: "primary", text: balance(sim.pRows), stale: true } },
  );
  sim.cancelWait(x);
  rec.push(
    {
      ko: `운영자가 pg_cancel_backend 로 기다림을 취소합니다. 앱은 오류가 아닌 WARNING 을 받습니다: 로컬에서는 이미 커밋됐고 대기 서버에는 복제되지 않았을 수 있다는 뜻입니다. 이제 다른 세션도 999 를 봅니다.`,
      en: `An operator cancels the wait with pg_cancel_backend. The app gets a WARNING, not an error: the transaction already committed locally but might not have been replicated to the standby. Other sessions now see 999.`,
    },
    {
      op: "canceling wait for synchronous replication",
      chip: "warning",
      read: { where: "primary", text: balance(sim.pRows), stale: false },
    },
  );
  sim.bulk("CREATE TABLE filler", DOWN_BULK_END);
  rec.push(
    {
      ko: `synchronous_commit = local 로 300만 행 표를 만들자 WAL 이 ${L(sim.pInsert)} 까지 늘었습니다. 슬롯이 ${L(sim.slotRestart)} 부터의 ${sizeText(sim.pInsert - sim.slotRestart)} 를 지우지 못하게 붙잡습니다. max_slot_wal_keep_size 가 기본값 -1 이면 한도가 없습니다.`,
      en: `Creating a 3,000,000-row table with synchronous_commit = local grows WAL to ${L(sim.pInsert)}. The slot keeps the ${sizeText(sim.pInsert - sim.slotRestart)} from ${L(sim.slotRestart)} from being removed. With max_slot_wal_keep_size at its default -1 there is no limit.`,
    },
    { op: "SET synchronous_commit = local; CREATE TABLE ...", chip: "committed" },
  );
  const from = sim.startStandby();
  sim.observe(row("catchup", DOWN_CATCHUP));
  rec.push(
    {
      ko: `대기 서버를 다시 켜면 walreceiver 가 ${L(from)}, 곧 멈춘 자리가 든 WAL 세그먼트의 처음부터 슬롯으로 다시 받습니다. 20ms 마다 본 첫 줄은 state 가 catchup, sync_state 가 potential 이었습니다. 따라잡는 동안은 동기 대기 서버로 셈하지 않습니다.`,
      en: `When the standby starts again, the walreceiver resumes through the slot from ${L(from)}, the start of the WAL segment holding its stop point. The first row seen while polling every 20ms had state catchup and sync_state potential. While catching up it does not count as a synchronous standby.`,
    },
    { link: { kind: "w", from: "primary", detail: `${L(from)} .. ${DOWN_CATCHUP.sent}` } },
  );
  sim.observe(row("streaming", DOWN_STREAMING));
  rec.push(
    {
      ko: `모두 받자 state 는 streaming, sync_state 는 sync 가 됩니다. 그런데 replay 는 아직 ${DOWN_STREAMING.replay} 입니다. sync 는 동기 커밋이 이 서버의 보고를 기다린다는 뜻이지, 대기 서버의 질의가 최신 값을 본다는 뜻이 아닙니다.`,
      en: `Once everything is received, state becomes streaming and sync_state sync. Replay, however, is still at ${DOWN_STREAMING.replay}. sync means synchronous commits wait for this server's reports, not that queries on the standby see the latest values.`,
    },
    {
      link: {
        kind: "r",
        from: "standby1",
        detail: `write ${DOWN_STREAMING.write} flush ${DOWN_STREAMING.flush} apply ${DOWN_STREAMING.replay}`,
      },
    },
  );
  sim.background("PRUNE_VACUUM_SCAN ...", DOWN_CAUGHT_UP - sim.pInsert);
  sim.pFlush = sim.pInsert;
  const end = L(DOWN_CAUGHT_UP);
  sim.observe(row("streaming", { sent: end, write: end, flush: end, replay: end }));
  rec.push({
    ko: `조금 뒤에는 네 위치가 모두 ${end} 에 닿아 같아졌습니다. 그사이 autovacuum 이 새 표를 훑으며 PRUNE_VACUUM_SCAN 같은 기록을 더 썼습니다. restart_lsn 도 여기까지 옮겨 슬롯이 붙잡은 WAL 은 0 이 되었습니다.`,
    en: `A little later all four positions were equal at ${end}. Meanwhile autovacuum scanned the new table and wrote more records such as PRUNE_VACUUM_SCAN. restart_lsn moved here too, so the slot holds no WAL any more.`,
  });
}

// ---------------------------------------------------------------- 시나리오 4: 승격과 타임라인

/** 실험 12 (한 번의 실행): id 1 을 넣은 뒤 0/03004910. id 10 은 0/030049B8 까지, 끊긴 사이 RUNNING_XACTS 와 id 11 이
 *  0/03004A98 까지. 승격 뒤 id 12 는 0/03009378 까지. 옛 주 서버는 다시 켜진 뒤 0/030092F8, 따르려다 멈춘 복구 위치 0/03009430 */
export const FAIL_BASE = parseLsn("0/03004910");
export const FAIL_FPI_END = parseLsn("0/030091F0");
export const OLD_RESTART = parseLsn("0/030092F8");
/** 실험 16: 장애 뒤 다시 켠 옛 주 서버의 슬롯 standby1. restart_lsn 이 기본 백업 때의 체크포인트 0/02000028 로 돌아가 있었다 */
export const OLD_SLOT_RESTART = parseLsn("0/02000028");
export const OLD_RECOVERY_POINT = parseLsn("0/03009430");

function failoverScenario(rec: Recorder) {
  const sim = rec.sim;
  const L = fmtLsn;
  const ins = (id: number): [string, number][] => [
    [`INSERT id=${id}`, REC.heapInsert],
    ["INSERT_LEAF", REC.insertLeaf],
  ];
  rec.push({
    ko: `비동기 복제입니다. 두 서버 모두 타임라인 1 에서 ${L(FAIL_BASE)} 까지 같습니다.`,
    en: `Asynchronous replication. Both servers are on timeline 1 and agree up to ${L(FAIL_BASE)}.`,
  });
  const a = sim.change(ins(10), [[10, 1000]]);
  sim.commit(a, "on");
  const m = sim.send()!;
  sim.recvWrite(m);
  sim.recvFlush();
  sim.replay();
  sim.receiveReply(sim.reply());
  rec.push(
    {
      ko: `id 10 을 넣고 커밋합니다. 힙 INSERT, 인덱스 INSERT_LEAF, COMMIT 이 ${L(m.end)} 까지 대기 서버로 가서 다시 해졌으므로 두 서버 모두 10 이 있습니다.`,
      en: `Insert id 10 and commit. The heap INSERT, the index INSERT_LEAF and the COMMIT reach the standby up to ${L(m.end)} and are replayed, so both servers have 10.`,
    },
    {
      op: "INSERT INTO accounts VALUES (10, 1000)",
      chip: "committed",
      link: { kind: "w", from: "primary", detail: wDetail(m) },
    },
  );
  sim.cutLink();
  sim.background("RUNNING_XACTS", REC.runningXacts);
  rec.push({
    ko: `두 서버 사이의 네트워크가 끊깁니다. 주 서버는 이를 바로 알지 못해 pg_stat_replication 에 streaming 줄이 그대로 남습니다. 그사이 서버가 스스로 RUNNING_XACTS 기록을 하나 썼습니다.`,
    en: `The network between the servers is cut. The primary does not notice at once, so its streaming row stays in pg_stat_replication. Meanwhile the server wrote a RUNNING_XACTS record on its own.`,
  });
  const b = sim.change(ins(11), [[11, 1100]]);
  sim.commit(b, "on");
  const lost = sim.send()!;
  rec.push(
    {
      ko: `id 11 을 넣고 커밋하면 ${L(sim.pFlush)} 까지 주 서버 디스크에 내려가 앱은 성공을 받습니다. walsender 가 소켓에 써서 sent_lsn 은 ${L(lost.end)} 로 올랐지만, write 와 flush 는 ${L(sim.rFlush)} 에 머뭅니다. 보낸 것과 받은 것은 다릅니다.`,
      en: `Inserting id 11 and committing flushes WAL on the primary up to ${L(sim.pFlush)} and the app gets success. The walsender wrote it to the socket, so sent_lsn is ${L(lost.end)}, but write and flush stay at ${L(sim.rFlush)}. Sent is not received.`,
    },
    {
      op: "INSERT INTO accounts VALUES (11, 1100)",
      chip: "committed",
      link: { kind: "lost", from: "primary", detail: wDetail(lost) },
    },
  );
  sim.crashPrimary();
  rec.push({
    ko: `주 서버가 죽습니다. 대기 서버가 받아 다시 한 WAL 은 ${L(sim.sReplay)} 까지이고, id 11 의 기록은 없습니다.`,
    en: `The primary dies. The WAL the standby received and replayed ends at ${L(sim.sReplay)}; it has no record of id 11.`,
  });
  const at = sim.promote();
  rec.push(
    {
      ko: `대기 서버에서 SELECT pg_promote() 를 부릅니다. 받은 WAL 을 다 다시 하고 ${L(at)} 에서 타임라인 2 를 시작해 END_OF_RECOVERY 와 CHECKPOINT_REDO 를 쓰고 쓰기를 받습니다. pg_wal 의 00000002.history 에 갈라진 자리가 적힙니다.`,
      en: `SELECT pg_promote() is called on the standby. It replays all the WAL it has, starts timeline 2 at ${L(at)}, writes END_OF_RECOVERY and CHECKPOINT_REDO and accepts writes. 00000002.history in pg_wal records where history forked.`,
    },
    { op: "SELECT pg_promote()", chip: { label: "t", tone: "committed" } },
  );
  sim.writeNew(
    [
      ["FPI_FOR_HINT x4", FAIL_FPI_END - sim.sReplay],
      ["INSERT id=12 FPW", 192],
      ["INSERT_LEAF FPW", 160],
      ["COMMIT", REC.commit],
    ],
    [[12, 1200]],
  );
  rec.push(
    {
      ko: `targetServerType=primary 로 붙는 앱이 새 주 서버에서 id 12 를 넣습니다. 승격 때 시작한 체크포인트 뒤 처음 고치는 페이지라 FPW 와 FPI_FOR_HINT 같은 페이지 사본이 붙어 ${L(sim.sReplay)} 까지 갑니다. 새 주 서버에는 1, 10, 12 만 있습니다. 성공을 받았던 id 11 은 사라졌습니다.`,
      en: `An app connecting with targetServerType=primary inserts id 12 on the new primary. These are the first changes to those pages after the checkpoint started at promotion, so page images (FPW, FPI_FOR_HINT) come along, up to ${L(sim.sReplay)}. The new primary has only 1, 10 and 12. id 11, which had returned success, is gone.`,
    },
    { op: "INSERT INTO accounts VALUES (12, 1200)", chip: "committed" },
  );
  sim.restartOld(
    [
      ["CHECKPOINT_SHUTDOWN", sim.pInsert + REC.checkpointShutdown],
      ["FPI_FOR_HINT x4", OLD_RESTART],
    ],
    "primary",
  );
  const oldRows: [number, number][] = [
    [1, 100],
    [10, 1000],
    [11, 1100],
  ];
  rec.push(
    {
      ko: `옛 주 서버를 다시 켜면 자기 WAL 로 복구를 마치고 타임라인 1 의 주 서버로 일어납니다. 11 을 가진 채 쓰기를 받습니다. 주소 목록 맨 앞에 이 서버를 둔 targetServerType=primary 앱은 이쪽에 붙어 10, 11 을 봤습니다. 주 서버가 둘인 상태입니다. 슬롯 standby1 은 남았지만 restart_lsn 은 체크포인트에 저장해 둔 ${L(OLD_SLOT_RESTART)} 로 돌아가 있습니다.`,
      en: `Restarted, the old primary finishes recovery from its own WAL and comes up as a timeline 1 primary. It still has 11 and accepts writes. An app with targetServerType=primary and this server first in its host list connected here and saw 10 and 11. There are now two primaries. Slot standby1 survived, but its restart_lsn went back to ${L(OLD_SLOT_RESTART)}, the value saved at a checkpoint.`,
    },
    {
      oldRows,
      op: { ko: "옛 주 서버 다시 켜기", en: "restart the old primary" },
      chip: { label: "pg_is_in_recovery() = f", tone: "error" },
    },
  );
  sim.restartOld(
    [
      ["FPI_FOR_HINT", OLD_RECOVERY_POINT - REC.checkpointShutdown],
      ["CHECKPOINT_SHUTDOWN", OLD_RECOVERY_POINT],
    ],
    "standby",
  );
  rec.push(
    {
      ko: `옛 주 서버에 standby.signal 과 primary_conninfo 를 주고 새 주 서버를 따르게 하면, 타임라인 1 을 ${L(at)} 까지만 받고 "new timeline 2 forked off current database system timeline 1 before current recovery point ${L(OLD_RECOVERY_POINT)}" 라는 로그를 남긴 채 멈춥니다. pg_rewind 나 새 기본 백업으로 다시 맞춰야 합니다.`,
      en: `Given standby.signal and primary_conninfo to follow the new primary, the old primary receives timeline 1 only up to ${L(at)} and stops with "new timeline 2 forked off current database system timeline 1 before current recovery point ${L(OLD_RECOVERY_POINT)}". It must be resynchronized with pg_rewind or a new base backup.`,
    },
    {
      oldRows,
      op: {
        ko: "옛 주 서버: standby.signal, primary_conninfo",
        en: "old primary: standby.signal, primary_conninfo",
      },
      chip: "error",
      link: { kind: "w", from: "standby1", detail: `0/03000000 .. ${L(at)}` },
    },
  );
}

// ---------------------------------------------------------------- 진입점

const SETUP: Record<
  ReplScenario,
  { base: number; rows: [number, number][]; run: (r: Recorder) => void }
> = {
  async: { base: ASYNC_BASE, rows: [[1, 100]], run: asyncScenario },
  sync: { base: SYNC_BASE, rows: [[1, 153]], run: syncScenario },
  down: { base: DOWN_BASE, rows: [[1, 154]], run: downScenario },
  failover: { base: FAIL_BASE, rows: [[1, 100]], run: failoverScenario },
};

export function replicationFrames(scenario: ReplScenario, locale: Locale): Frame<ReplState>[] {
  const s = SETUP[scenario];
  const rec = new Recorder(new Sim(s.base, s.rows), scenario, locale);
  s.run(rec);
  return rec.frames;
}

const rowsToken = (rows: [number, number][]) =>
  rows.map(([id, b]) => `${id}=${b}`).join(",") || "-";
const serverToken = (v: ServerView) =>
  `${v.name} ${v.role} tl${v.tl} ${v.pos.map((p) => `${p.label} ${p.lsn}`).join(" ")} rows ${rowsToken(v.rows)}`;

/** SVG aria-label 과 e2e 가 쓰는 한 줄 상태 */
export function stateLine(s: ReplState): string {
  const parts = [serverToken(s.primary), serverToken(s.standby)];
  parts.push(
    s.repl
      ? `repl ${s.repl.state} ${s.repl.sync} sent ${s.repl.sent} write ${s.repl.write} flush ${s.repl.flush} replay ${s.repl.replay}`
      : "repl none",
  );
  if (s.slot)
    parts.push(
      `slot ${s.slot.active ? "active" : "inactive"} restart ${s.slot.restart} retained ${s.slot.retained}`,
    );
  if (s.client.op)
    parts.push(`app ${s.client.op}${s.client.chip ? ` ${s.client.chip.label}` : ""}`);
  if (s.read) parts.push(`read ${s.read.where} ${s.read.text}`);
  if (s.link)
    parts.push(
      `link ${s.link.kind} from ${s.link.from}${s.link.detail ? ` ${s.link.detail}` : ""}`,
    );
  if (s.levels) parts.push(`levels ${LEVELS.filter((l) => s.levels![l]).join(",") || "none"}`);
  if (s.history) parts.push(`history ${s.history.replace(/\t/g, " ")}`);
  return parts.join("; ");
}
