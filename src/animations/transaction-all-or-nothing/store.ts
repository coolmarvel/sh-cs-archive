// 확정된 값과 아직 확정하지 않은 변경을 따로 두는 작은 저장소 (DB-004). 격리 수준 묶음의 장면들이 함께 쓴다.
export type Rows = Readonly<Record<string, number>>;

/** 읽는 문장이 무엇을 보나: 확정 전 값까지, 문장마다 새로 찍은 사진, 첫 문장에서 찍은 사진 한 장 */
export type Sight = "dirty" | "statement" | "first";

export type WriteResult = "ok" | "wait" | "conflict";

interface Txn {
  sight: Sight;
  photo: { rows: Rows; at: number } | null;
  draft: Rows;
  /** 끝날 때까지 붙들고 있는 줄 */
  held: Set<string>;
}

export class Store {
  private rows: Rows;
  /** 확정이 몇 번 있었나 */
  private commits = 0;
  /** 줄마다 마지막으로 바뀐 확정의 번호 */
  private readonly changedAt = new Map<string, number>();
  private readonly txns = new Map<string, Txn>();

  constructor(rows: Rows) {
    this.rows = rows;
  }

  get committed(): Rows {
    return this.rows;
  }

  begin(who: string, sight: Sight = "statement"): void {
    this.txns.set(who, { sight, photo: null, draft: {}, held: new Set() });
  }

  private open(who: string): Txn {
    const t = this.txns.get(who);
    if (!t) throw new Error(`${who} 의 트랜잭션이 없다`);
    return t;
  }

  /** 아직 확정하지 않은 제 변경 */
  draft(who: string): Rows {
    return this.txns.get(who)?.draft ?? {};
  }

  /** 붙들고 있는 사진. 문장마다 새로 찍는 트랜잭션은 null */
  photo(who: string): Rows | null {
    return this.txns.get(who)?.photo?.rows ?? null;
  }

  /** 문장 하나가 보는 줄들. 제가 고친 것은 확정 전이라도 보인다 */
  see(who: string): Rows {
    const t = this.open(who);
    let base = this.rows;
    if (t.sight === "first") {
      t.photo ??= { rows: this.rows, at: this.commits };
      base = t.photo.rows;
    }
    if (t.sight === "dirty")
      for (const other of this.txns.values()) base = { ...base, ...other.draft };
    return { ...base, ...t.draft };
  }

  /** 줄을 붙든다. 남이 붙든 줄은 그 트랜잭션이 끝날 때까지 기다리고, 사진을 찍은 뒤에 바뀐 줄은 붙들 수 없다 */
  hold(who: string, key: string): WriteResult {
    const t = this.open(who);
    for (const [name, other] of this.txns) if (name !== who && other.held.has(key)) return "wait";
    if (t.photo && (this.changedAt.get(key) ?? 0) > t.photo.at) return "conflict";
    t.held.add(key);
    return "ok";
  }

  /** 고치려면 먼저 줄을 붙들어야 한다 */
  write(who: string, key: string, value: number): WriteResult {
    const got = this.hold(who, key);
    if (got === "ok") {
      const t = this.open(who);
      t.draft = { ...t.draft, [key]: value };
    }
    return got;
  }

  commit(who: string): void {
    const { draft } = this.open(who);
    this.commits += 1;
    for (const key of Object.keys(draft)) this.changedAt.set(key, this.commits);
    this.rows = { ...this.rows, ...draft };
    this.txns.delete(who);
  }

  /** 되돌리기. 접속이 끊겨도 데이터베이스가 같은 일을 한다 */
  rollback(who: string): void {
    this.open(who);
    this.txns.delete(who);
  }
}
