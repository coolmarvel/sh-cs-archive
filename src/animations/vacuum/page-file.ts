// 버전을 남기는 표의 파일 (DB-005). 고치면 옛 버전은 죽은 채 남고, 새 버전은 빈자리에 들어간다. 빈자리가 없으면 파일 끝에 페이지를 더한다.
// 청소는 죽은 버전의 자리를 비우고, 맨 끝의 빈 페이지만 파일에서 잘라 낸다. PostgreSQL 의 방식이다.

/** 페이지 하나에 들어가는 버전의 수. 그림을 위해 줄였다 */
export const SLOTS = 4;

export interface Stored {
  row: string;
  value: number;
  dead: boolean;
}
export type Page = readonly (Stored | null)[];

export class PageFile {
  private list: (Stored | null)[][] = [];

  constructor(rows: readonly string[]) {
    for (const row of rows) this.put(row, 1);
  }

  private put(row: string, value: number) {
    let page = this.list.find((p) => p.includes(null));
    if (!page) {
      page = Array.from({ length: SLOTS }, () => null);
      this.list.push(page);
    }
    page[page.indexOf(null)] = { row, value, dead: false };
  }
  private current(): Stored[] {
    return this.list.flat().filter((x): x is Stored => x !== null && !x.dead);
  }

  /** 지금의 줄을 모두 고친다. 새로 쓴 버전의 이름을 돌려준다 */
  updateAll(): string[] {
    const rows = this.current();
    for (const x of rows) x.dead = true;
    for (const x of rows) this.put(x.row, x.value + 1);
    return rows.map((x) => `${x.row} ${x.value + 1}`);
  }
  remove(rows: readonly string[]) {
    for (const x of this.current()) if (rows.includes(x.row)) x.dead = true;
  }
  /** 죽은 버전을 치우고, 끝에서부터 빈 페이지를 잘라 낸다. 잘라 낸 페이지의 수를 돌려준다 */
  vacuum(): number {
    this.list = this.list.map((p) => p.map((x) => (x?.dead ? null : x)));
    const before = this.list.length;
    while (this.list.at(-1)?.every((x) => x === null)) this.list.pop();
    return before - this.list.length;
  }
  /** 지금의 줄만 새 파일에 옮겨 적는다 */
  rewrite() {
    const rows = this.current();
    this.list = [];
    for (const x of rows) this.put(x.row, x.value);
  }

  pages(): Page[] {
    return this.list.map((p) => p.map((x) => (x ? { ...x } : null)));
  }
}

export const count = (pages: readonly Page[], dead: boolean) =>
  pages.flat().filter((x) => x?.dead === dead).length;
