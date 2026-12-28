// 아주 작은 데이터베이스. 메모리와 디스크에 페이지와 로그가 따로 있고, 꺼지면 메모리에 있던 것이 사라진다 (DB-007).
// 로그와 장애 복구 묶음의 장면들이 함께 쓴다.

export interface LogRecord {
  /** 붙은 차례. 0부터 */
  id: number;
  tx: string;
  kind: "change" | "commit";
  page?: string;
  value?: string;
}

interface Page {
  value: string;
  /** 이 페이지를 마지막으로 바꾼 기록까지 세면 몇 개인가. 페이지에 찍히는 LSN 의 역할 */
  upto: number;
}

export class LogStore {
  private memory = new Map<string, Page>();
  private disk = new Map<string, Page>();
  private records: LogRecord[] = [];
  private flushed = 0;
  private writes = 0;
  private on = true;

  constructor(pages: Readonly<Record<string, string>>) {
    for (const [name, value] of Object.entries(pages)) {
      this.memory.set(name, { value, upto: 0 });
      this.disk.set(name, { value, upto: 0 });
    }
  }

  /** 메모리의 페이지를 고치고, 무엇을 바꿨는지 로그 끝에 붙인다. 둘 다 아직 메모리에 있다 */
  change(tx: string, page: string, value: string) {
    this.records.push({ id: this.records.length, tx, kind: "change", page, value });
    this.memory.set(page, { value, upto: this.records.length });
  }
  commit(tx: string) {
    this.records.push({ id: this.records.length, tx, kind: "commit" });
  }
  /** 로그를 끝까지 내린다. 이어진 자리에 한 번 쓴다 */
  flushLog() {
    if (this.flushed === this.records.length) return;
    this.flushed = this.records.length;
    this.writes += 1;
  }
  /** 페이지를 내려도 되나: 그 페이지를 바꾼 기록이 먼저 내려가 있어야 한다 */
  mayWrite(page: string) {
    return this.memory.get(page)!.upto <= this.flushed;
  }
  /** 규칙을 보지 않고 페이지 하나를 내린다. 부르는 쪽이 mayWrite 를 먼저 본다 */
  writePage(page: string) {
    this.disk.set(page, { ...this.memory.get(page)! });
    this.writes += 1;
  }
  /** 전원이 나간다. 메모리의 페이지와 아직 내리지 않은 로그가 사라진다 */
  powerOff() {
    this.memory.clear();
    this.records = this.records.slice(0, this.flushed);
    this.on = false;
  }

  /** 디스크에 쓴 횟수 */
  get writeCount() {
    return this.writes;
  }
  get alive() {
    return this.on;
  }
  pages() {
    return [...this.disk.keys()].map((name) => {
      const memory = this.memory.get(name)?.value ?? null;
      const disk = this.disk.get(name)!.value;
      return { name, memory, disk, dirty: memory !== null && memory !== disk };
    });
  }
  log() {
    return this.records.map((r) => ({ ...r, onDisk: r.id < this.flushed }));
  }
}
