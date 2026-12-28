// 글 하나와 색인 둘 (DB-005). 고친 열이 어느 색인에도 없고 새 버전이 같은 페이지에 들어가면 색인은 그대로 두고 옛 자리에서 새 자리로 잇는다(HOT).
// 둘 가운데 하나라도 어긋나면 모든 색인에 새 항목을 적는다. PostgreSQL 의 방식이다.

/** 페이지 하나에 들어가는 자리의 수. 그림을 위해 줄였다 */
export const SLOTS = 4;

export interface Version {
  kind: "version";
  title: string;
  visits: number;
  dead: boolean;
  /** 이어지는 새 버전의 자리. 이어 주지 않으면 null */
  next: number | null;
}
/** 자리 번호는 1부터 센다. note 는 '그 자리로 가라' 는 안내만 남은 자리, other 는 다른 글이다 */
export type Slot = Version | { kind: "note"; to: number } | { kind: "other"; id: number } | null;

export interface Entry {
  key: string;
  slot: number;
}

export class PostTable {
  readonly id = 7;
  private slots: Slot[];
  private ids: Entry[];
  private titles: Entry[];

  /** 자리 1에 글 7을 두고, 나머지는 받은 차례로 채운다. null 은 비워 둔 자리다 */
  constructor(title: string, visits: number, rest: readonly (number | null)[]) {
    const others = rest.map((id): Slot => (id === null ? null : { kind: "other", id }));
    this.slots = [{ kind: "version", title, visits, dead: false, next: null }, ...others];
    this.ids = [{ key: String(this.id), slot: 1 }];
    this.titles = [{ key: title, slot: 1 }];
  }

  /** 지금의 버전이 있는 자리 */
  live(): number {
    return this.slots.findIndex((s) => s?.kind === "version" && !s.dead) + 1;
  }
  private free(page: number): number | null {
    for (let i = page * SLOTS; i < (page + 1) * SLOTS; i++)
      if (this.slots[i] === null) return i + 1;
    return null;
  }

  /** 글 7을 고친다. 새 버전의 자리와, 색인을 건드리지 않아도 되는지를 돌려준다 */
  update(change: Partial<Pick<Version, "title" | "visits">>): { slot: number; hot: boolean } {
    const from = this.live();
    const old = this.slots[from - 1] as Version;
    const page = Math.floor((from - 1) / SLOTS);
    const here = this.free(page);
    const slot = here ?? this.free(page + 1)!;
    const hot = here !== null && (change.title ?? old.title) === old.title;
    this.slots[from - 1] = { ...old, dead: true, next: hot ? slot : null };
    this.slots[slot - 1] = { ...old, ...change, dead: false, next: null };
    return { slot, hot };
  }
  /** 지금의 버전을 가리키는 항목을 색인에 적는다 */
  addEntry(index: "ids" | "titles") {
    const slot = this.live();
    const now = this.slots[slot - 1] as Version;
    this[index].push({ key: index === "ids" ? String(this.id) : now.title, slot });
  }

  /** 색인의 첫 항목이 가리키는 자리에서 지금의 버전까지 거치는 자리들 */
  path(): number[] {
    const out = [this.ids[0].slot];
    for (;;) {
      const s = this.slots[out[out.length - 1] - 1];
      const to = s?.kind === "note" ? s.to : s?.kind === "version" ? s.next : null;
      if (to === null) return out;
      out.push(to);
    }
  }

  /** 페이지 안의 정리. 색인이 가리키는 자리에는 안내만 남기고, 그 뒤의 죽은 버전은 자리째 비운다 */
  tidy() {
    const [root, ...rest] = this.path();
    const live = this.live();
    if (root === live) return;
    this.slots[root - 1] = { kind: "note", to: live };
    for (const s of rest) if (s !== live) this.slots[s - 1] = null;
  }
  /** 청소. 죽은 버전을 가리키는 항목을 색인에서 치우고 그 자리를 비운다 */
  vacuum() {
    const dead = (n: number) => {
      const s = this.slots[n - 1];
      return s?.kind === "version" && s.dead && s.next === null;
    };
    this.ids = this.ids.filter((e) => !dead(e.slot));
    this.titles = this.titles.filter((e) => !dead(e.slot));
    this.slots = this.slots.map((s, i) => (dead(i + 1) ? null : s));
  }

  view() {
    return {
      slots: this.slots.map((s) => (s ? { ...s } : null)),
      ids: this.ids.map((e) => ({ ...e })),
      titles: this.titles.map((e) => ({ ...e })),
    };
  }
}
