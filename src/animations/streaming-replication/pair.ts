// 주 서버와 대기 서버 한 쌍의 모형. 기록을 붙이고, 보내고, 차례로 다시 한다 (DB-008).

export interface LogRecord {
  id: number;
  /** 고친 페이지. null 이면 확정 기록이다 */
  page: string | null;
  value: number;
}
export type Values = Readonly<Record<string, number>>;

/** 기록이 차지하는 바이트와 장면의 로그가 시작하는 자리. LSN 레슨과 같은 값이다 */
export const BYTES = { change: 72, commit: 40 } as const;
export const START = 1000;

export class Pair {
  readonly log: LogRecord[] = [];
  /** 대기 서버가 받은 기록의 수, 다시 한 기록의 수 */
  received = 0;
  replayed = 0;

  constructor(
    private readonly start: Values,
    /** 대기 서버가 가진 사본. 따로 주지 않으면 주 서버와 같게 시작한다 */
    readonly copied: Record<string, number> = { ...start },
  ) {}

  change(page: string, value: number) {
    this.log.push({ id: this.log.length, page, value });
    return this;
  }
  commit() {
    this.log.push({ id: this.log.length, page: null, value: 0 });
    return this;
  }
  receive(n = this.log.length) {
    this.received = n;
    return this;
  }
  replay(n = this.received) {
    this.replayed = n;
    return this;
  }

  private apply(base: Values, n: number): Values {
    const pages = { ...base };
    for (const r of this.log.slice(0, n)) if (r.page) pages[r.page] = r.value;
    return pages;
  }
  /** 마지막 확정 기록까지의 기록 수. 그 뒤의 변경은 읽는 쪽에 보이지 않는다 */
  private committed(n: number) {
    return this.log.slice(0, n).findLastIndex((r) => r.page === null) + 1;
  }
  primary() {
    const n = this.log.length;
    return {
      pages: this.apply(this.start, n),
      reads: this.apply(this.start, this.committed(n)),
      open: this.committed(n) < n,
    };
  }
  standby() {
    const n = this.replayed;
    return {
      pages: this.apply(this.copied, n),
      reads: this.apply(this.copied, this.committed(n)),
      open: this.committed(n) < n,
    };
  }
  /** 앞에서 n 개의 기록이 끝나는 바이트 위치 */
  position(n: number) {
    return this.log
      .slice(0, n)
      .reduce((at, r) => at + (r.page === null ? BYTES.commit : BYTES.change), START);
  }
}

/** 기록이 어디까지 갔나: 주 서버에만 있다, 대기 서버가 받았다, 대기 서버가 다시 했다 */
export type Reach = "here" | "received" | "replayed";
export const reachOf = (pair: Pair, id: number): Reach =>
  id < pair.replayed ? "replayed" : id < pair.received ? "received" : "here";
