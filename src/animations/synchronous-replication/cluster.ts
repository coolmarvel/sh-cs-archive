// 확정이 대기 서버의 답을 기다리는 모형. 답이 몇이면 되는지를 정해 두고, 받기와 내리기와 다시 하기를 하나씩 돌린다 (DB-008).

export interface Commit {
  id: number;
  who: string;
  page: string;
  value: number;
}
export type Values = Readonly<Record<string, number>>;
/** 확정을 부탁한 쪽이 받은 것: 아직 기다린다, 확정했다는 답, 기다림이 취소되어 경고만 */
export type Answer = "wait" | "told" | "warned";
/** 기록이 있는 곳: 주 서버에만, 대기 서버가 받는 중, 필요한 수의 대기 서버가 내렸다고 알려 왔다 */
export type Kept = "here" | "received" | "kept";

interface Standby {
  on: boolean;
  received: number;
  reported: number;
  replayed: number;
}

export class Cluster {
  readonly log: Commit[] = [];
  readonly standbys: Standby[];
  primaryOn = true;
  private readonly canceled = new Set<number>();

  constructor(
    private readonly start: Values,
    /** 대기 서버 몇 대의 답이 있어야 하나. 0 이면 기다리지 않는다 */
    private readonly need: number,
    count = 1,
  ) {
    this.standbys = Array.from({ length: count }, () => ({
      on: true,
      received: 0,
      reported: 0,
      replayed: 0,
    }));
  }

  commit(who: string, page: string, value: number) {
    this.log.push({ id: this.log.length, who, page, value });
    return this;
  }
  /** 켜져 있는 대기 서버가 지금까지의 로그를 모두 받는다 */
  receive(i = 0) {
    const s = this.standbys[i];
    if (!s.on || !this.primaryOn) throw new Error("끊긴 대기 서버는 받을 수 없다");
    s.received = this.log.length;
    return this;
  }
  /** 받은 것을 디스크에 내렸다고 알려 온다 */
  report(i = 0) {
    this.standbys[i].reported = this.standbys[i].received;
    return this;
  }
  replay(i = 0) {
    this.standbys[i].replayed = this.standbys[i].received;
    return this;
  }
  /** 받고, 알리고, 다시 하기까지 한 번에 */
  follow(i = 0) {
    return this.receive(i).report(i).replay(i);
  }
  power(i: number, on: boolean) {
    this.standbys[i].on = on;
    return this;
  }
  losePrimary() {
    this.primaryOn = false;
    return this;
  }
  /** 기다리는 확정 하나의 기다림을 취소한다. 확정 자체는 없어지지 않는다 */
  cancel(who: string) {
    for (const c of this.log)
      if (c.who === who && this.answer(c.id) === "wait") this.canceled.add(c.id);
    return this;
  }

  private reports(id: number) {
    return this.standbys.filter((s) => s.reported > id).length;
  }
  answer(id: number): Answer {
    if (this.canceled.has(id)) return "warned";
    return this.reports(id) >= this.need ? "told" : "wait";
  }
  kept(id: number): Kept {
    if (this.reports(id) >= Math.max(1, this.need)) return "kept";
    return this.standbys.some((s) => s.received > id) ? "received" : "here";
  }
  private apply(commits: readonly Commit[]): Values {
    const out = { ...this.start };
    for (const c of commits) out[c.page] = c.value;
    return out;
  }
  /** 주 서버의 다른 접속이 읽는 값. 기다리는 확정은 아직 보이지 않는다 */
  primaryReads(): Values {
    return this.apply(this.log.filter((c) => this.answer(c.id) !== "wait"));
  }
  standbyReads(i = 0): Values {
    return this.apply(this.log.slice(0, this.standbys[i].replayed));
  }
}
