// 줄의 변경만 보내는 복제: 보내는 쪽의 줄 서 있는 변경, 받는 쪽에서 반영하기와 멈추기 (DB-008).

/** local 은 그 서버에서 직접 쓴 줄, applied 는 건너온 변경으로 쓴 줄 */
export type RowLook = "same" | "local" | "applied";
export interface Row {
  id: number;
  balance: number;
  note?: string;
  look: RowLook;
}
export interface Table {
  /** 메모 열이 있는가 */
  note: boolean;
  rows: readonly Row[];
}
export interface Change {
  kind: "insert" | "update";
  id: number;
  balance: number;
  note?: string;
}
export type Outcome = "applied" | "exists" | "column" | "missing";

const byId = (rows: readonly Row[]) => [...rows].sort((a, b) => a.id - b.id);

export class RowChanges {
  sender: Table;
  receiver: Table;
  /** 아직 건너가지 못한 변경. 앞의 것이 끝나야 뒤의 것이 간다 */
  queue: readonly Change[] = [];

  constructor(rows: readonly (readonly [number, number])[]) {
    const table = (): Table => ({
      note: false,
      rows: rows.map(([id, balance]) => ({ id, balance, look: "same" })),
    });
    this.sender = table();
    this.receiver = table();
  }

  private put(where: "sender" | "receiver", row: Row) {
    const t = this[where];
    this[where] = { ...t, rows: byId([...t.rows.filter((r) => r.id !== row.id), row]) };
  }
  private has(where: "sender" | "receiver", id: number) {
    return this[where].rows.some((r) => r.id === id);
  }

  /** 보내는 쪽에 쓴다. 확정된 변경이 줄 끝에 선다 */
  write(change: Change) {
    if ((change.kind === "insert") === this.has("sender", change.id))
      throw new Error("보내는 쪽에서 할 수 없는 변경이다");
    const { id, balance, note } = change;
    this.put("sender", { id, balance, note, look: "local" });
    this.queue = [...this.queue, change];
    return this;
  }
  /** 받는 쪽에 직접 쓴다. 보통 서버라 막지 않고, 보내는 쪽으로 가지도 않는다 */
  writeThere(id: number, balance: number) {
    this.put("receiver", { id, balance, look: "local" });
    return this;
  }
  removeThere(id: number) {
    this.receiver = {
      ...this.receiver,
      rows: this.receiver.rows.filter((r) => r.id !== id),
    };
    return this;
  }
  /** 표의 모양을 바꾸는 명령은 건너가지 않는다 */
  addNote(where: "sender" | "receiver") {
    this[where] = { ...this[where], note: true };
    return this;
  }

  /** 줄의 맨 앞 변경을 받는 쪽에 반영한다. 못 하면 줄에 그대로 남는다 */
  send(): Outcome {
    const [change, ...rest] = this.queue;
    if (!change) throw new Error("보낼 변경이 없다");
    if (this.sender.note && !this.receiver.note) return "column";
    const there = this.has("receiver", change.id);
    if (change.kind === "insert" && there) return "exists";
    this.queue = rest;
    if (change.kind === "update" && !there) return "missing";
    const { id, balance, note } = change;
    this.put("receiver", { id, balance, note, look: "applied" });
    return "applied";
  }
}
