// 버전을 남기는 표 (DB-005). 고치면 옛 버전에 지운 번호를 적고 새 버전을 빈자리에 쓴다. PostgreSQL 의 방식이다.
// 트랜잭션이 어떻게 끝났는지는 버전이 아니라 따로 적는다. MVCC 묶음의 장면들이 함께 쓴다.

export type Fate = "running" | "committed" | "aborted";

export interface Version {
  /** 페이지 안의 자리. 0부터 */
  slot: number;
  row: string;
  value: number;
  /** 넣은 트랜잭션의 번호 */
  born: number;
  /** 지운 트랜잭션의 번호 */
  died: number | null;
}

/** 스냅숏. 표를 베낀 것이 아니라, 찍을 때 아직 끝나지 않은 트랜잭션을 적은 것이다 */
export interface Snapshot {
  /** 이 번호부터는 아직 끝난 적이 없다 */
  limit: number;
  /** limit 보다 작지만 그때 하는 중이던 번호 */
  running: readonly number[];
  /** 스냅숏을 든 트랜잭션 자신의 번호 */
  me?: number;
}

/** 스냅숏에서 본 트랜잭션 하나. 그때 안 끝났으면 나중에 확정했어도 running 이다 */
export type Seen = "mine" | Fate;

export class VersionStore {
  private fates = new Map<number, Fate>();
  private list: Version[] = [];

  constructor(private next: number) {}

  /** 쓰기를 시작하며 번호를 하나 받는다 */
  begin(): number {
    this.fates.set(this.next, "running");
    return this.next++;
  }
  private end(id: number, fate: Fate) {
    if (this.fates.get(id) !== "running") throw new Error(`${id} 는 하는 중이 아니다`);
    this.fates.set(id, fate);
  }
  commit(id: number) {
    this.end(id, "committed");
  }
  abort(id: number) {
    this.end(id, "aborted");
  }
  fate(id: number): Fate {
    const f = this.fates.get(id);
    if (!f) throw new Error(`${id} 는 없는 번호다`);
    return f;
  }
  allFates(): { id: number; fate: Fate }[] {
    return [...this.fates].map(([id, fate]) => ({ id, fate }));
  }

  versions(): Version[] {
    return this.list.map((v) => ({ ...v })).sort((a, b) => a.slot - b.slot);
  }
  private free(): number {
    const used = new Set(this.list.map((v) => v.slot));
    let slot = 0;
    while (used.has(slot)) slot++;
    return slot;
  }
  insert(id: number, row: string, value: number): Version {
    const v: Version = { slot: this.free(), row, value, born: id, died: null };
    this.list.push(v);
    return v;
  }
  /** 고치거나 지울 버전: 넣은 쪽이 되돌려지지 않았고, 지운 쪽이 없거나 되돌려진 것 */
  private live(row: string): Version {
    const v = this.list.find(
      (x) =>
        x.row === row &&
        this.fate(x.born) !== "aborted" &&
        (x.died === null || this.fate(x.died) === "aborted"),
    );
    if (!v) throw new Error(`${row} 가 없다`);
    return v;
  }
  /** 지우기는 번호를 적는 것이 전부다. 버전은 자리에 남는다 */
  remove(id: number, row: string): Version {
    const v = this.live(row);
    v.died = id;
    return v;
  }
  update(id: number, row: string, value: number): Version {
    this.remove(id, row);
    return this.insert(id, row, value);
  }

  snapshot(me?: number): Snapshot {
    const all = [...this.fates];
    const limit = Math.max(0, ...all.filter(([, f]) => f !== "running").map(([id]) => id)) + 1;
    return {
      limit,
      running: all.filter(([id, f]) => f === "running" && id < limit).map(([id]) => id),
      me,
    };
  }
  /** 번호 하나를 스냅숏으로 판정한다 */
  seen(id: number, snap: Snapshot): Seen {
    if (id === snap.me) return "mine";
    if (id >= snap.limit || snap.running.includes(id)) return "running";
    return this.fate(id);
  }
  /** 넣은 쪽이 끝났고, 지운 쪽은 없거나 아직이거나 되돌려졌으면 보인다 */
  sees(v: Version, snap: Snapshot): boolean {
    const born = this.seen(v.born, snap);
    if (born !== "mine" && born !== "committed") return false;
    if (v.died === null) return true;
    const died = this.seen(v.died, snap);
    return died === "running" || died === "aborted";
  }
  read(row: string, snap: Snapshot): Version | null {
    const found = this.list.filter((v) => v.row === row && this.sees(v, snap));
    if (found.length > 1) throw new Error(`${row} 의 버전이 둘 보인다`);
    return found[0] ?? null;
  }
}
