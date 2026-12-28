// 청소의 기준 (DB-005). 쥐고 있는 스냅숏과 하는 중인 번호 가운데 가장 오래된 것이 기준이다. 그 앞에서 지워진 버전만 치운다. PostgreSQL 의 방식이다.

/** 버전 하나가 살아 있던 동안. 넣은 번호에서 시작해 지운 번호에서 끝난다 */
export interface Span {
  value: number;
  from: number;
  to: number | null;
  cleared: boolean;
}

export class Timeline {
  private spans: Span[] = [{ value: 100, from: 11, to: null, cleared: false }];
  /** 아직 아무도 쓰지 않은 첫 번호 */
  next = 12;
  /** T3 이 쥔 스냅숏. 이 번호부터는 끝나지 않은 것으로 친다 */
  snapshot: number | null = null;
  /** T3 이 받고 아직 확정하지 않은 번호 */
  running: number | null = null;

  /** 다른 트랜잭션이 A 를 고치고 바로 확정한다 */
  update(value: number) {
    const id = this.next++;
    for (const s of this.spans) s.to ??= id;
    this.spans.push({ value, from: id, to: null, cleared: false });
  }
  /** T3 이 다른 줄을 고쳐 번호를 받는다 */
  write() {
    this.running = this.next++;
  }
  /** 지금 스냅숏을 찍으면 적힐 가장 오래된 번호. 하는 중인 번호가 있으면 그 번호다 */
  private oldestOfNow(): number {
    return this.running ?? this.next;
  }
  read() {
    this.snapshot = this.oldestOfNow();
  }
  letGo() {
    this.snapshot = null;
  }
  finish() {
    this.snapshot = null;
    this.running = null;
  }
  /** 청소의 기준. 이 번호보다 앞에서 지워진 버전만 치울 수 있다 */
  edge(): number {
    return Math.min(this.snapshot ?? this.next, this.oldestOfNow());
  }
  /** 청소. 치운 버전의 수를 돌려준다 */
  vacuum(): number {
    const edge = this.edge();
    const gone = this.spans.filter((s) => !s.cleared && s.to !== null && s.to < edge);
    for (const s of gone) s.cleared = true;
    return gone.length;
  }
  /** T3 이 쥔 스냅숏으로 보이는 값 */
  seenByT3(): number | null {
    return this.spans.find((s) => sees(s, this.snapshot))?.value ?? null;
  }
  all(): Span[] {
    return this.spans.map((s) => ({ ...s }));
  }
}

function sees(s: Span, snapshot: number | null): boolean {
  return snapshot !== null && s.from < snapshot && (s.to === null || s.to >= snapshot);
}

/** 지금의 버전이거나, 쥐고 있는 스냅숏으로 보이는 버전인가 */
export const wanted = (s: Span, snapshot: number | null) => s.to === null || sees(s, snapshot);
