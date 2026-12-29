// MySQL 의 복제: 바이너리 로그의 기록이 받는 쪽의 릴레이 로그로 건너가고, 반동기는 적었다는 답을 한도까지만 기다린다 (DB-008).
import type { Row, Table } from "@/animations/logical-replication/row-changes";

/** 바이너리 로그의 기록: 줄의 변경이거나, 표에 메모 열을 더하는 명령 */
export type Entry = { kind: "update"; id: number; balance: number } | { kind: "note" };
/** 답을 기다리는 한도(초). rpl_semi_sync_source_timeout 의 기본값 */
export const LIMIT = 10;

function applied(table: Table, entry: Entry, look: Row["look"]): Table {
  if (entry.kind === "note") return { ...table, note: true };
  if (!table.rows.some((r) => r.id === entry.id)) throw new Error("고칠 줄이 없다");
  return {
    ...table,
    rows: table.rows.map((r) => (r.id === entry.id ? { ...r, balance: entry.balance, look } : r)),
  };
}

export class BinlogPair {
  /** 표에는 확정된 값, 곧 지금 읽으면 나오는 값이 있다 */
  source: Table;
  replica: Table;
  binlog: readonly Entry[] = [];
  relay: readonly Entry[] = [];
  replicaOn = true;
  /** 지금 기다리는 확정이 기다린 시간(초) */
  waited = 0;
  private committed = 0;
  private replayed = 0;

  constructor(
    rows: readonly (readonly [number, number])[],
    /** 반동기: 적었다는 답을 기다린다 */
    public waits: boolean,
  ) {
    const table = (): Table => ({
      note: false,
      rows: rows.map(([id, balance]) => ({ id, balance, look: "same" })),
    });
    this.source = table();
    this.replica = table();
  }

  /** 답을 기다리는 확정이 있는가 */
  get waiting() {
    return this.committed < this.binlog.length;
  }
  /** 받는 쪽이 아직 받지 못한 기록의 수 */
  get onlyHere() {
    return this.binlog.length - this.relay.length;
  }

  private finish() {
    for (const e of this.binlog.slice(this.committed))
      this.source = applied(this.source, e, "local");
    this.committed = this.binlog.length;
    this.waited = 0;
  }

  /** 확정을 부탁한다. 바이너리 로그에 적고, 기다리지 않는 설정이면 바로 확정을 마친다 */
  commit(entry: Entry) {
    if (this.waiting) throw new Error("앞의 확정이 아직 기다린다");
    this.binlog = [...this.binlog, entry];
    if (!this.waits) this.finish();
    return this;
  }
  /** 받는 쪽이 건너온 기록을 릴레이 로그에 적는다 */
  receive() {
    if (!this.replicaOn) throw new Error("꺼진 서버는 받을 수 없다");
    this.relay = this.binlog;
    return this;
  }
  /** 적었다는 답이 돌아온다 */
  answer() {
    if (this.onlyHere > 0) throw new Error("적지 않은 기록에는 답할 수 없다");
    this.finish();
    return this;
  }
  /** 답 없이 시간이 흐른다. 한도에 닿으면 기다리기를 그만두고 비동기로 바꾼다 */
  pass(seconds: number) {
    if (!this.waiting) throw new Error("기다리는 확정이 없다");
    this.waited += seconds;
    if (this.waited >= LIMIT) {
      this.waits = false;
      this.finish();
    }
    return this;
  }
  /** 릴레이 로그에 있는 것을 자기 표에 반영한다 */
  replay() {
    for (const e of this.relay.slice(this.replayed))
      this.replica = applied(this.replica, e, "applied");
    this.replayed = this.relay.length;
    return this;
  }
  /** 받는 쪽이 꺼진다 */
  leave() {
    this.replicaOn = false;
    return this;
  }
  /** 돌아와 밀린 것을 다 받고 반영한다. 다 따라잡았으니 다시 답을 기다린다 */
  rejoin() {
    this.replicaOn = true;
    this.receive().replay();
    this.waits = true;
    return this;
  }
}
