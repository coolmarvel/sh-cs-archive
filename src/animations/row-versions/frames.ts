// 고치기, 지우기, 되돌리기가 버전에 하는 일 (DB-005). T1 이 고치고, T2 가 같은 줄을 읽는다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { VersionStore, type Fate, type Version } from "./version-store";

export type Doing = "rests" | "updates" | "deletes" | "commits" | "undoes";

export interface PageState {
  versions: readonly Version[];
  fates: readonly { id: number; fate: Fate }[];
  writer: { id: number; doing: Doing; slot: number };
  /** 이번에 적은 칸 */
  wrote: { slot: number; cell: "died" | "all" } | null;
  /** 방금 끝난 트랜잭션 */
  ended: number | null;
  /** 읽는 쪽. value 가 null 이면 줄이 없었다 */
  reader: { slot: number | null; value: number | null } | null;
  /** 눈여겨볼 버전: 아무에게도 보이지 않는 것 */
  unseen: number | null;
}

class Sheet {
  readonly db = new VersionStore(11);
  private at = 0;
  private id = 0;
  private doing: Doing = "rests";
  constructor() {
    const first = this.db.begin();
    this.db.insert(first, "A", 100);
    this.db.commit(first);
  }
  snap(part: Partial<PageState> = {}): PageState {
    return {
      versions: this.db.versions(),
      fates: this.db.allFates(),
      writer: { id: this.id, doing: this.doing, slot: this.at },
      wrote: null,
      ended: null,
      reader: null,
      unseen: null,
      ...part,
    };
  }
  /** 쓰는 쪽이 새 트랜잭션을 시작한다. 그림은 부른 쪽이 찍는다 */
  begin() {
    this.id = this.db.begin();
    return this;
  }
  /** 옛 버전에 지운 번호를 적는다 */
  mark(doing: "updates" | "deletes") {
    this.doing = doing;
    this.at = this.db.remove(this.id, "A").slot;
    return this.snap({ wrote: { slot: this.at, cell: "died" } });
  }
  /** 새 버전을 빈자리에 쓴다 */
  write(value: number) {
    this.doing = "updates";
    this.at = this.db.insert(this.id, "A", value).slot;
    return this.snap({ wrote: { slot: this.at, cell: "all" } });
  }
  end(how: "commits" | "undoes") {
    this.doing = how;
    if (how === "commits") this.db.commit(this.id);
    else this.db.abort(this.id);
    return this.snap({ ended: this.id });
  }
  /** 읽는 쪽이 지금 새로 찍은 스냅숏으로 읽는다 */
  read(part: Partial<PageState> = {}) {
    const found = this.db.read("A", this.db.snapshot());
    if (this.doing === "commits" || this.doing === "undoes") this.doing = "rests";
    return this.snap({
      reader: { slot: found?.slot ?? null, value: found?.value ?? null },
      ...part,
    });
  }
}

export function scenarios(locale: Locale): Scenario<PageState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: PageState[], captions: string[]): Scenario<PageState> => ({
    label,
    frames: captions.map((caption, i): Frame<PageState> => ({ state: states[i], caption })),
  });

  const up = new Sheet().begin();
  const updated = [
    new Sheet().snap(),
    up.mark("updates"),
    up.write(70),
    up.read(),
    up.end("commits"),
    up.read(),
    up.snap({ unseen: 0 }),
  ];

  const del = new Sheet().begin();
  const deleted = [
    new Sheet().snap(),
    del.mark("deletes"),
    del.read(),
    del.end("commits"),
    del.read({ unseen: 0 }),
  ];

  const un = new Sheet().begin();
  un.mark("updates");
  const wrote = un.write(999);
  const undone = [
    { ...wrote, wrote: null },
    un.end("undoes"),
    un.read(),
    un.snap({ unseen: 1 }),
    { ...un.begin().mark("updates"), unseen: 1 },
    { ...un.write(60), unseen: 1 },
  ];

  return [
    make(ko ? "고치면" : "An update", updated, [
      ko
        ? "표의 한 페이지입니다. A 는 100 이고, 11번 트랜잭션이 넣었습니다. 지운 쪽은 없습니다."
        : "One page of a table. A is 100, added by transaction 11. Nobody has deleted it.",
      ko
        ? "T1(12번)이 A 를 70 으로 고칩니다. 100 을 지우는 대신 지운 번호 칸에 12 를 적습니다."
        : "T1 (number 12) changes A to 70. It does not erase 100. It writes 12 as the deleter.",
      ko
        ? "그리고 빈자리에 70 을 새로 씁니다. 넣은 번호도 12 입니다. A 의 버전이 둘이 됐습니다."
        : "Then it writes 70 into an empty slot, added by 12 too. Now A has two versions.",
      ko
        ? "T2 가 A 를 읽습니다. 12번은 아직 하는 중이라 못 본 척하고, 기다리지 않고 100 을 읽습니다."
        : "T2 reads A. Number 12 is still running, so T2 ignores it and reads 100 without waiting.",
      ko
        ? "T1 이 확정합니다. 12번의 상태만 바뀌고, 버전은 하나도 건드리지 않습니다."
        : "T1 commits. Only the status of 12 changes. No version is touched.",
      ko
        ? "T2 가 다시 읽습니다. 이제 12번이 한 일을 믿으니 100 은 지워진 것이고, 70 이 보입니다."
        : "T2 reads again. Now it trusts what 12 did: 100 counts as deleted, and T2 sees 70.",
      ko
        ? "100 은 아직 자리에 남아 있습니다. 볼 사람이 아무도 없어지면 나중에 치웁니다."
        : "100 is still in its slot. It is cleared away later, once nobody can need it.",
    ]),
    make(ko ? "지우면" : "A delete", deleted, [
      ko
        ? "다시 A 하나뿐인 페이지입니다. 이번에는 T1 이 A 를 지우려 합니다."
        : "The page with only A in it again. This time T1 wants to delete A.",
      ko
        ? "지운 번호 칸에 12 를 적습니다. 지우기는 이것이 전부입니다."
        : "It writes 12 as the deleter. That is all a delete does.",
      ko
        ? "T2 가 읽습니다. 12번이 아직 하는 중이니 지우지 않은 셈이라, 100 을 읽습니다."
        : "T2 reads. Number 12 is still running, so the delete does not count, and T2 reads 100.",
      ko ? "T1 이 확정합니다." : "T1 commits.",
      ko
        ? "T2 가 다시 읽으니 A 가 없습니다. 하지만 100 은 자리에 그대로 있습니다."
        : "T2 reads again and finds no A. Yet 100 is still sitting in its slot.",
    ]),
    make(ko ? "되돌리면" : "A rollback", undone, [
      ko
        ? "T1(12번)이 A 를 999 로 고친 뒤입니다. 아직 확정하지 않았습니다."
        : "T1 (number 12) has changed A to 999. It has not committed yet.",
      ko
        ? "T1 이 되돌립니다. 버전은 그대로 두고, 12번의 상태만 '되돌림' 으로 바꿉니다."
        : "T1 rolls back. It leaves the versions alone. Only the status of 12 becomes rolled back.",
      ko
        ? "T2 가 읽습니다. 되돌린 쪽이 지웠으니 지우지 않은 셈입니다. 100 이 보입니다."
        : "T2 reads. The deleter was rolled back, so nothing was deleted. T2 sees 100.",
      ko
        ? "999 는 되돌린 쪽이 넣었으니 누구에게도 보이지 않습니다. 자리만 차지합니다."
        : "999 was added by the one that rolled back, so nobody can see it. It only takes up room.",
      ko
        ? "T1 이 13번으로 다시 고칩니다. 100 의 지운 번호를 13 으로 덮어씁니다."
        : "T1 tries again as number 13. It overwrites the deleter of 100 with 13.",
      ko
        ? "그리고 60 을 새로 씁니다. 지운 번호가 되돌린 쪽이어도 다음 고치기에는 지장이 없습니다."
        : "Then it writes 60. A deleter that was rolled back does not get in the way of a new change.",
    ]),
  ];
}

export function describe(s: PageState): string {
  const page = s.versions
    .map((v) => `A ${v.value} 넣은 번호 ${v.born} 지운 번호 ${v.died ?? "없음"}`)
    .join(", ");
  const fates = s.fates
    .map((f) => `${f.id} ${{ running: "하는 중", committed: "확정", aborted: "되돌림" }[f.fate]}`)
    .join(", ");
  const reader = s.reader
    ? ` / T2 ${s.reader.value === null ? "A 없음" : `${s.reader.value} 읽음`}`
    : "";
  return `${page} / ${fates}${reader}`;
}
