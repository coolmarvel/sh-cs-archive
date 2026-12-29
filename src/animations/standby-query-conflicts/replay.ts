// 대기 서버가 로그를 차례로 다시 하다가, 거기서 도는 질의와 부딪치는 모형 (DB-008).

/** 표의 칸: 지금 값, 지워졌지만 자리에 남은 옛 버전, 청소되어 빈자리, 새로 더한 열 */
export type VersionLook = "current" | "old" | "cleaned" | "added";
export interface Version {
  text: string;
  look: VersionLook;
}
/** 로그에 적히는 일: A 를 고침, 옛 버전을 치움, 다른 줄을 고침, 표를 잠그고 열을 더함 */
export type Entry =
  | { kind: "update"; text: string }
  | { kind: "cleanup" }
  | { kind: "other"; text: string }
  | { kind: "alter"; text: string };
export type Table = readonly Version[];

function apply(table: Table, e: Entry): Table {
  if (e.kind === "update")
    return [
      ...table.map((v): Version => (v.look === "current" ? { ...v, look: "old" } : v)),
      { text: e.text, look: "current" },
    ];
  if (e.kind === "cleanup")
    return table.map((v): Version => (v.look === "old" ? { ...v, look: "cleaned" } : v));
  if (e.kind === "alter") return [...table, { text: e.text, look: "added" }];
  return table;
}

export class Pair {
  readonly log: Entry[] = [];
  received = 0;
  replayed = 0;
  /** 대기 서버의 질의가 읽고 있는 버전의 자리. 질의가 없으면 null */
  reading: number | null = null;

  constructor(private readonly start: Table) {}

  write(e: Entry) {
    this.log.push(e);
    return this;
  }
  primary(): Table {
    return this.log.reduce(apply, this.start);
  }
  standby(): Table {
    return this.log.slice(0, this.replayed).reduce(apply, this.start);
  }
  /** 질의가 지금 값을 읽기 시작한다 */
  query() {
    this.reading = this.standby().findIndex((v) => v.look === "current");
    return this;
  }
  endQuery() {
    this.reading = null;
    return this;
  }
  /** 다음 기록을 다시 하면 질의가 보던 것이 사라지거나, 질의가 읽는 표를 잠가야 하나 */
  conflict(): boolean {
    const next = this.log[this.replayed];
    if (this.reading === null || !next || this.replayed >= this.received) return false;
    if (next.kind === "alter") return true;
    return next.kind === "cleanup" && this.standby()[this.reading].look === "old";
  }
  /** 받고, 부딪치는 기록 앞까지 다시 한다 */
  follow() {
    this.received = this.log.length;
    while (this.replayed < this.received && !this.conflict()) this.replayed += 1;
    return this;
  }
}
