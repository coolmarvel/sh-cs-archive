// 잠금 하나하나를 누가 쥐었고 누가 줄을 섰나 (DB-006). 잠금 묶음의 장면들이 함께 쓴다.

/** 줄 잠금의 네 세기. 약한 것부터 (PostgreSQL 문서 표 13.3) */
export type RowMode = "FOR KEY SHARE" | "FOR SHARE" | "FOR NO KEY UPDATE" | "FOR UPDATE";

/** 표 잠금의 여덟 모드. 약한 것부터 (PostgreSQL 문서 표 13.2) */
export type TableMode =
  | "ACCESS SHARE"
  | "ROW SHARE"
  | "ROW EXCLUSIVE"
  | "SHARE UPDATE EXCLUSIVE"
  | "SHARE"
  | "SHARE ROW EXCLUSIVE"
  | "EXCLUSIVE"
  | "ACCESS EXCLUSIVE";

export type Mode = RowMode | TableMode;

/** 함께 쥘 수 없는 짝. 두 표는 대각선에 대칭이다 */
export const CLASHES: Readonly<Record<Mode, readonly Mode[]>> = {
  "FOR KEY SHARE": ["FOR UPDATE"],
  "FOR SHARE": ["FOR NO KEY UPDATE", "FOR UPDATE"],
  "FOR NO KEY UPDATE": ["FOR SHARE", "FOR NO KEY UPDATE", "FOR UPDATE"],
  "FOR UPDATE": ["FOR KEY SHARE", "FOR SHARE", "FOR NO KEY UPDATE", "FOR UPDATE"],
  "ACCESS SHARE": ["ACCESS EXCLUSIVE"],
  "ROW SHARE": ["EXCLUSIVE", "ACCESS EXCLUSIVE"],
  "ROW EXCLUSIVE": ["SHARE", "SHARE ROW EXCLUSIVE", "EXCLUSIVE", "ACCESS EXCLUSIVE"],
  "SHARE UPDATE EXCLUSIVE": [
    "SHARE UPDATE EXCLUSIVE",
    "SHARE",
    "SHARE ROW EXCLUSIVE",
    "EXCLUSIVE",
    "ACCESS EXCLUSIVE",
  ],
  SHARE: [
    "ROW EXCLUSIVE",
    "SHARE UPDATE EXCLUSIVE",
    "SHARE ROW EXCLUSIVE",
    "EXCLUSIVE",
    "ACCESS EXCLUSIVE",
  ],
  "SHARE ROW EXCLUSIVE": [
    "ROW EXCLUSIVE",
    "SHARE UPDATE EXCLUSIVE",
    "SHARE",
    "SHARE ROW EXCLUSIVE",
    "EXCLUSIVE",
    "ACCESS EXCLUSIVE",
  ],
  EXCLUSIVE: [
    "ROW SHARE",
    "ROW EXCLUSIVE",
    "SHARE UPDATE EXCLUSIVE",
    "SHARE",
    "SHARE ROW EXCLUSIVE",
    "EXCLUSIVE",
    "ACCESS EXCLUSIVE",
  ],
  "ACCESS EXCLUSIVE": [
    "ACCESS SHARE",
    "ROW SHARE",
    "ROW EXCLUSIVE",
    "SHARE UPDATE EXCLUSIVE",
    "SHARE",
    "SHARE ROW EXCLUSIVE",
    "EXCLUSIVE",
    "ACCESS EXCLUSIVE",
  ],
};

export const clash = (a: Mode, b: Mode): boolean => CLASHES[a].includes(b);

/** 누가 무엇을 어떤 세기로 원하나 */
export interface Ask {
  who: string;
  key: string;
  mode: Mode;
}

export class LockTable {
  private held: readonly Ask[] = [];
  private queue: readonly Ask[] = [];

  /** 곧바로 쥘 수 있으면 쥐고 true. 아니면 줄 끝에 서고 false */
  ask(who: string, key: string, mode: Mode): boolean {
    const want = { who, key, mode };
    if (this.inTheWay(want, this.queue).length > 0) {
      this.queue = [...this.queue, want];
      return false;
    }
    this.held = [...this.held, want];
    return true;
  }

  holders(key: string): readonly Ask[] {
    return this.held.filter((a) => a.key === key);
  }

  waiters(key: string): readonly Ask[] {
    return this.queue.filter((a) => a.key === key);
  }

  /** who 를 막는 쪽. 기다리지 않으면 빈 줄이다 */
  blockers(who: string): string[] {
    const at = this.queue.findIndex((a) => a.who === who);
    return at < 0 ? [] : this.inTheWay(this.queue[at], this.queue.slice(0, at));
  }

  /** 기다리던 요청을 거둔다(취소, 시간 초과). 뒤에 섰던 쪽이 풀릴 수 있다 */
  giveUp(who: string): string[] {
    this.queue = this.queue.filter((a) => a.who !== who);
    return this.grant();
  }

  /** 트랜잭션이 끝나면 쥔 것을 모두 놓는다. 그래서 새로 쥐게 된 쪽을 차례로 돌려준다 */
  release(who: string, key?: string): string[] {
    this.held = this.held.filter((a) => a.who !== who || (key !== undefined && a.key !== key));
    return this.grant();
  }

  /** 부딪치는 잠금을 쥔 쪽과, 앞에서 기다리는 부딪치는 요청의 주인 */
  private inTheWay(want: Ask, ahead: readonly Ask[]): string[] {
    const hit = (a: Ask) => a.who !== want.who && a.key === want.key && clash(a.mode, want.mode);
    return [...new Set([...this.held.filter(hit), ...ahead.filter(hit)].map((a) => a.who))];
  }

  private grant(): string[] {
    const woken: string[] = [];
    let left: readonly Ask[] = [];
    for (const want of this.queue) {
      if (this.inTheWay(want, left).length > 0) left = [...left, want];
      else {
        this.held = [...this.held, want];
        woken.push(want.who);
      }
    }
    this.queue = left;
    return woken;
  }
}
