// 확정과 되돌리기는 상태표의 칸 하나를 바꾸는 일이고, 처음 읽는 쪽이 줄에 표시를 남긴다 (DB-005).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { VersionStore, type Fate } from "../row-versions/version-store";

export type Who = "T1" | "T2" | "T3";
export type Doing = "added" | "reads" | "commits" | "undoes" | "looks" | "marks" | "rests";

export interface RecordState {
  rows: readonly { slot: number; name: string; value: number; born: number; mark: Fate | null }[];
  fates: readonly { id: number; fate: Fate }[];
  actor: { who: Who; doing: Doing };
  /** 표시 칸을 그리나 */
  marks: boolean;
  /** 이번에 들여다보거나 표시한 줄 */
  touched: readonly number[];
  /** 줄마다 보이나. 아직 읽지 않았으면 비어 있다 */
  seen: Readonly<Record<number, boolean>>;
  /** 상태표를 찾아봤나, 바꿨나 */
  table: "asked" | "changed" | null;
}

const NAMES = ["A", "B", "C", "D"];

class Book {
  readonly db = new VersionStore(11);
  private marks: Record<number, Fate> = {};
  private seen: Record<number, boolean> = {};
  private actor: RecordState["actor"] = { who: "T1", doing: "added" };
  private id: number;
  constructor(private showMarks: boolean) {
    this.db.commit(this.db.begin());
    this.id = this.db.begin();
    NAMES.forEach((n, i) => this.db.insert(this.id, n, (i + 1) * 10));
  }
  view(part: Partial<RecordState> = {}): RecordState {
    return {
      rows: this.db.versions().map((v) => ({
        slot: v.slot,
        name: v.row,
        value: v.value,
        born: v.born,
        mark: this.marks[v.slot] ?? null,
      })),
      fates: this.db.allFates(),
      actor: { ...this.actor },
      marks: this.showMarks,
      touched: [],
      seen: { ...this.seen },
      table: null,
      ...part,
    };
  }
  by(who: Who, doing: Doing) {
    this.actor = { who, doing };
    return this;
  }
  end(how: "commits" | "undoes") {
    if (how === "commits") this.db.commit(this.id);
    else this.db.abort(this.id);
    this.seen = {};
    return this.by("T1", how).view({ table: "changed" });
  }
  /** 줄마다 넣은 번호의 상태를 알아내어 보일지 정한다 */
  read(who: Who, slots: readonly number[], table: RecordState["table"]) {
    const snap = this.db.snapshot();
    for (const v of this.db.versions())
      if (slots.includes(v.slot)) this.seen[v.slot] = this.db.sees(v, snap);
    return this.by(who, "reads").view({ touched: slots, table });
  }
  mark(who: Who, slots: readonly number[]) {
    this.read(who, slots, null);
    for (const s of slots) this.marks[s] = this.db.fate(this.id);
    return this.by(who, "marks").view({ touched: slots });
  }
  forget() {
    this.seen = {};
    return this;
  }
}

export function scenarios(locale: Locale): Scenario<RecordState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: RecordState[],
    captions: string[],
  ): Scenario<RecordState> => ({
    label,
    frames: captions.map((caption, i): Frame<RecordState> => ({ state: states[i], caption })),
  });
  const all = [0, 1, 2, 3];

  const c = new Book(false);
  const committed = [
    c.view(),
    c.read("T2", all, null),
    c.end("commits"),
    c.read("T2", all, "asked"),
  ];

  const u = new Book(false);
  const undone = [
    u.view(),
    u.end("undoes"),
    u.read("T2", all, "asked"),
    u.by("T2", "rests").view(),
  ];

  const h = new Book(true);
  h.end("commits");
  const marked = [
    h.by("T1", "rests").view(),
    h.by("T2", "looks").view({ touched: [0], table: "asked" }),
    h.mark("T2", [0]),
    h.mark("T2", [1, 2, 3]),
    h.forget().read("T3", all, null),
  ];

  return [
    make(ko ? "확정하면" : "A commit", committed, [
      ko
        ? "T1(12번)이 네 줄을 넣었습니다. 줄마다 12 가 적혀 있고, 12번의 상태는 하는 중입니다."
        : "T1 (number 12) has added four rows. Each one says 12, and the status of 12 is running.",
      ko
        ? "T2 가 읽습니다. 12번이 아직 끝나지 않았으니, 네 줄 모두 없는 셈입니다."
        : "T2 reads. Number 12 is not done yet, so none of the four rows count.",
      ko
        ? "T1 이 확정합니다. 상태표의 칸 하나만 바꿉니다. 줄은 하나도 건드리지 않습니다."
        : "T1 commits. It changes one entry in the status table and does not touch a single row.",
      ko
        ? "T2 가 다시 읽으니 네 줄이 모두 보입니다. 백만 줄이어도 바뀌는 칸은 하나입니다."
        : "T2 reads again and sees all four rows. For a million rows it would still be one entry.",
    ]),
    make(ko ? "되돌리면" : "A rollback", undone, [
      ko
        ? "같은 네 줄입니다. 이번에는 T1 이 되돌리려 합니다."
        : "The same four rows. This time T1 is going to roll back.",
      ko
        ? "T1 이 되돌립니다. 이번에도 칸 하나만 바꿉니다. 넣은 줄을 지우러 다니지 않습니다."
        : "T1 rolls back. Again it changes one entry. It does not go around deleting its rows.",
      ko
        ? "T2 가 읽습니다. 줄은 그대로 있지만, 넣은 12번이 되돌렸으니 모두 없는 셈입니다."
        : "T2 reads. The rows are still there, but 12 was rolled back, so none of them count.",
      ko
        ? "네 줄은 아무에게도 보이지 않은 채 자리만 차지합니다. 나중에 따로 치웁니다."
        : "Nobody can see the four rows. They only take up space until they are cleared away later.",
    ]),
    make(ko ? "처음 읽는 쪽" : "The first reader", marked, [
      ko
        ? "12번은 이미 확정했습니다. 줄마다 표시를 적는 칸이 있는데, 아직 비어 있습니다."
        : "Number 12 has committed. Every row has a field for a mark, and it is still empty.",
      ko
        ? "T2 가 첫 줄을 봅니다. 12번이 어떻게 끝났는지 줄만 보고는 몰라 상태표를 찾아봅니다."
        : "T2 looks at the first row. The row does not say how 12 ended, so T2 looks it up.",
      ko
        ? "확정이었습니다. T2 는 줄에 '확정' 이라고 표시해, 다음에 읽는 쪽이 또 찾지 않게 합니다."
        : "It was a commit. T2 marks the row with it, so later readers do not have to look it up.",
      ko
        ? "나머지 세 줄에도 표시합니다. 읽기만 했는데 페이지의 내용이 바뀌었습니다."
        : "T2 marks the other three rows as well. It has only been reading, and yet the page changed.",
      ko
        ? "T3 이 읽습니다. 표시가 있으니 상태표를 찾아보지 않고 바로 압니다."
        : "T3 reads. The marks are there, so T3 knows at once, without the status table.",
    ]),
  ];
}

export function describe(s: RecordState): string {
  const word = { running: "하는 중", committed: "확정", aborted: "되돌림" };
  const rows = s.rows
    .map((r) => {
      const seen = s.seen[r.slot];
      return `${r.name} ${r.value}${r.mark ? ` 표시 ${word[r.mark]}` : ""}${seen === undefined ? "" : seen ? " 보임" : " 안 보임"}`;
    })
    .join(", ");
  return `${rows} / ${s.fates.map((f) => `${f.id} ${word[f.fate]}`).join(", ")} / ${s.actor.who}`;
}
