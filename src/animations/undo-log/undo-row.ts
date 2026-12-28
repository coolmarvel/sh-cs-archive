// 그 자리에서 고치는 줄 하나와 언두 로그의 사슬 (DB-005). MySQL 의 저장 엔진인 InnoDB 의 방식이다.
// 줄에는 가장 새 값만 있고, 고치기 전의 값과 번호는 로그에 적어 앞의 것과 잇는다.

export interface Past {
  /** 로그에 적은 차례. 1부터 */
  no: number;
  value: number;
  /** 그 값을 쓴 번호 */
  by: number;
}

export class UndoRow {
  private log: Past[] = [];
  private count = 0;
  constructor(
    private value: number,
    private by: number,
  ) {}
  row() {
    return { value: this.value, by: this.by };
  }
  /** 새것이 앞에 온다. 줄에서 거슬러 가며 만나는 차례다 */
  past(): Past[] {
    return this.log.map((p) => ({ ...p })).reverse();
  }
  /** 고치기 전에 지금 값을 로그에 적는다 */
  keep() {
    this.log.push({ no: ++this.count, value: this.value, by: this.by });
  }
  /** 적어 둔 다음에 그 자리에서 고친다 */
  write(id: number, value: number) {
    if (this.log.at(-1)?.value !== this.value) throw new Error("옛 값을 먼저 적어야 한다");
    this.value = value;
    this.by = id;
  }
  /** 가장 나중에 적은 옛 값을 줄에 되살린다 */
  undoOne() {
    const p = this.log.pop();
    if (!p) throw new Error("되살릴 것이 없다");
    this.value = p.value;
    this.by = p.by;
    return p;
  }
  /** limit 보다 작은 번호만 끝나 있던 스냅숏으로 읽을 때 들르는 곳. 0 은 줄, 1부터는 거슬러 간 걸음 */
  walk(limit: number): { at: number; value: number; by: number; seen: boolean }[] {
    const out = [];
    for (const [at, p] of [this.row(), ...this.past()].entries()) {
      const seen = p.by < limit;
      out.push({ at, value: p.value, by: p.by, seen });
      if (seen) break;
    }
    return out;
  }
}
