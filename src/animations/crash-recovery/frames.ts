// 되살리기: 다시 할 곳부터 로그를 차례로 다시 하고, 확정 기록이 없는 트랜잭션은 없던 일로 친다 (DB-007).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export interface RedoRecord {
  id: number;
  tx: string;
  page?: string;
  value?: string;
}

/** 로그를 처음부터 다시 하는 그림 */
export interface RedoState {
  kind: "redo";
  alive: boolean;
  pages: { name: string; memory: string | null; disk: string }[];
  log: RedoRecord[];
  /** 지금 읽는 기록. 앞의 것은 이미 다시 했다 */
  reading: number | null;
  /** 로그에서 확정 기록을 찾은 트랜잭션 */
  committed: readonly string[];
  /** 로그를 끝까지 읽었나 */
  finished: boolean;
}

/** 페이지에 찍힌 LSN 과 견주는 그림 */
export interface StampState {
  kind: "stamp";
  pages: { name: string; rows: readonly number[]; lsn: number; fresh: boolean }[];
  log: { page: string; row: number; end: number }[];
  reading: number | null;
  verdict: "compare" | "skip" | "apply" | "applied" | null;
}

/** 확정하지 못한 T2 가 쓴 값을 두 데이터베이스가 다루는 그림 */
export interface UndoneState {
  kind: "undone";
  /** T2 의 확정 기록이 없다는 것을 알았나 */
  known: boolean;
  postgres: "both" | "skipped";
  innodb: "both" | "restored";
}

export type RecoveryState = RedoState | StampState | UndoneState;

/** 디스크에 남은 것만 가지고 메모리를 다시 만든다 */
export class Recovery {
  private memory = new Map<string, string>();
  private next = 0;
  private committed: string[] = [];
  private on = false;

  constructor(
    private readonly disk: Readonly<Record<string, string>>,
    private readonly log: readonly Omit<RedoRecord, "id">[],
  ) {}
  powerOn() {
    this.on = true;
    return this;
  }
  /** 기록 하나를 다시 한다. 누가 확정했는지는 따지지 않는다 */
  step() {
    const r = this.log[this.next];
    if (r.page) this.memory.set(r.page, r.value!);
    else this.committed.push(r.tx);
    this.next += 1;
    return this;
  }
  view(finished = false): RedoState {
    return {
      kind: "redo",
      alive: this.on,
      pages: Object.entries(this.disk).map(([name, disk]) => ({
        name,
        memory: this.memory.get(name) ?? null,
        disk,
      })),
      log: this.log.map((r, id) => ({ id, ...r })),
      reading: this.next === 0 || finished ? null : this.next - 1,
      committed: [...this.committed],
      finished,
    };
  }
}

/** 줄을 더하는 기록은 두 번 하면 안 된다. 페이지의 LSN 이 기록의 끝보다 작을 때만 한다 */
export interface Stamped {
  rows: readonly number[];
  lsn: number;
}
export function redoRow(page: Stamped, row: number, end: number): Stamped {
  return page.lsn >= end ? page : { rows: [...page.rows, row], lsn: end };
}

export function scenarios(locale: Locale): Scenario<RecoveryState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: RecoveryState[],
    captions: string[],
  ): Scenario<RecoveryState> => ({
    label,
    frames: captions.map((caption, i): Frame<RecoveryState> => ({ state: states[i], caption })),
  });

  const r = new Recovery({ A: "100", B: "100", C: "100" }, [
    { tx: "T1", page: "A", value: "70" },
    { tx: "T1", page: "B", value: "130" },
    { tx: "T1" },
    { tx: "T2", page: "C", value: "50" },
  ]);
  const redo: RedoState[] = [r.view(), r.powerOn().view()];
  for (let i = 0; i < 4; i += 1) redo.push(r.step().view());
  redo.push(r.view(true));

  const log = [
    { page: "A", row: 3, end: 1072 },
    { page: "B", row: 5, end: 1144 },
  ];
  const before: Record<"A" | "B", Stamped> = {
    A: { rows: [1, 2, 3], lsn: 1072 },
    B: { rows: [4], lsn: 900 },
  };
  const after = {
    A: redoRow(before.A, log[0].row, log[0].end),
    B: redoRow(before.B, log[1].row, log[1].end),
  };
  const stamp = (
    pages: typeof before,
    reading: number | null,
    verdict: StampState["verdict"],
  ): StampState => ({
    kind: "stamp",
    pages: [
      { name: "A", ...pages.A, fresh: false },
      { name: "B", ...pages.B, fresh: pages.B.rows.length > before.B.rows.length },
    ],
    log,
    reading,
    verdict,
  });
  const stamps: StampState[] = [
    stamp(before, null, null),
    stamp(before, 0, "compare"),
    stamp(before, 0, "skip"),
    stamp(before, 1, "apply"),
    stamp(after, 1, "applied"),
  ];

  const undone: UndoneState[] = [
    { kind: "undone", known: false, postgres: "both", innodb: "both" },
    { kind: "undone", known: true, postgres: "both", innodb: "both" },
    { kind: "undone", known: true, postgres: "skipped", innodb: "both" },
    { kind: "undone", known: true, postgres: "skipped", innodb: "restored" },
  ];

  return [
    make(ko ? "다시 하기" : "Redo", redo, [
      ko
        ? "전원이 나갔습니다. 메모리는 비었고, 디스크에는 옛 페이지와 로그가 남았습니다."
        : "The power has gone out. Memory is empty. The disk still has old pages and the log.",
      ko
        ? "다시 켭니다. 적어 둔 '다시 할 곳' 부터 로그를 차례로 읽습니다."
        : "Power is back. The log is read in order, starting at the 'redo from' point.",
      ko
        ? "첫 기록은 A=70 입니다. A 를 메모리로 읽어 와 70으로 고칩니다."
        : "The first record says A=70. Page A is read into memory and changed to 70.",
      ko
        ? "다음은 B=130 입니다. B 도 읽어 와 똑같이 고칩니다."
        : "The next one says B=130. Page B is read in and changed the same way.",
      ko
        ? "T1 의 확정 기록입니다. T1 이 확정했다는 것을 이 기록으로 압니다."
        : "This is the commit record of T1. It tells us that T1 did commit.",
      ko
        ? "T2 가 고친 C=50 입니다. 확정했는지 따지지 않고 이것도 그대로 다시 합니다."
        : "C=50 was a change by T2. It is redone too, without asking whether T2 committed.",
      ko
        ? "로그가 끝났습니다. T1 의 확정 기록은 있었고, T2 의 것은 끝까지 없었습니다."
        : "The log ends here. It had a commit record for T1 and none for T2.",
    ]),
    make(ko ? "이미 내려간 페이지" : "Already on disk", stamps, [
      ko
        ? "꺼지기 전에 A 는 내려갔고 B 는 못 내려갔습니다. 페이지마다 LSN 이 찍혀 있습니다."
        : "Page A made it to disk before the crash, B did not. Each page carries its LSN.",
      ko
        ? "첫 기록은 'A 에 책 3 넣기' 이고 1072에서 끝납니다. A 에 찍힌 LSN 과 견줍니다."
        : "The first record puts book 3 into A and ends at 1072. Compare that with the LSN on page A.",
      ko
        ? "A 도 1072입니다. 이미 들어 있다는 뜻이니 건너뜁니다. 또 하면 책 3이 둘이 됩니다."
        : "A also says 1072, so it is already in there. Skip it. Doing it again would add book 3 twice.",
      ko
        ? "다음은 'B 에 책 5 넣기' 이고 1144에서 끝납니다. B 의 LSN 은 900이라 아직 없습니다."
        : "The next record puts book 5 into B and ends at 1144. Page B says 900, so it is not in there yet.",
      ko
        ? "B 에 넣고 LSN 도 1144로 바꿉니다. 이제 이 기록을 다시 만나도 건너뜁니다."
        : "It goes into B, and the LSN of B becomes 1144. If this record comes up again, it is skipped.",
    ]),
    make(ko ? "확정하지 않은 일" : "Never committed", undone, [
      ko
        ? "로그를 끝까지 다시 했습니다. T2 가 고친 C=50 도 옛 값 100과 함께 되살아났습니다."
        : "The whole log has been redone. C=50 by T2 is back, and so is the old value 100.",
      ko
        ? "그런데 로그에 T2 의 확정 기록이 없습니다. T2 가 한 일은 없던 일이 되어야 합니다."
        : "But the log has no commit record for T2, so its work must count for nothing.",
      ko
        ? "PostgreSQL 은 50을 그대로 두고, 읽을 때 건너뜁니다. 보이는 값은 100입니다."
        : "PostgreSQL leaves the 50 where it is and skips it when reading. What you see is 100.",
      ko
        ? "InnoDB 는 언두 로그의 옛 값으로 되돌립니다. 되돌리는 동안에도 보이는 값은 100입니다."
        : "InnoDB puts back the old value from its undo log. Even before that is done, what you see is 100.",
    ]),
  ];
}

export function describe(s: RecoveryState): string {
  if (s.kind === "redo") {
    const pages = s.pages
      .map((p) => `${p.name} 메모리 ${p.memory ?? "없음"} 디스크 ${p.disk}`)
      .join(", ");
    const text = (r: RedoRecord) => (r.page ? `${r.page}=${r.value}` : `${r.tx} 확정`);
    return [
      s.alive ? "켜짐" : "꺼짐",
      pages,
      `로그 ${s.log.map(text).join(" ")}`,
      s.reading === null ? null : `읽는 기록 ${text(s.log[s.reading])}`,
      s.finished ? "로그 끝" : null,
      s.committed.length ? `확정 기록을 찾음 ${s.committed.join(", ")}` : null,
    ]
      .filter(Boolean)
      .join(" / ");
  }
  if (s.kind === "stamp") {
    const verdict = {
      compare: "견주는 중",
      skip: "건너뜀",
      apply: "다시 해야 함",
      applied: "다시 함",
    };
    return [
      ...s.pages.map((p) => `${p.name} 책 ${p.rows.join(" ")} LSN ${p.lsn}`),
      s.reading === null
        ? null
        : `읽는 기록 ${s.log[s.reading].page} 에 책 ${s.log[s.reading].row}, 끝 ${s.log[s.reading].end}`,
      s.verdict ? verdict[s.verdict] : null,
    ]
      .filter(Boolean)
      .join(" / ");
  }
  return [
    s.known ? "T2 의 확정 기록 없음" : "로그를 다 다시 함",
    `PostgreSQL ${s.postgres === "both" ? "100과 50이 있음" : "50은 건너뛰고 100을 봄"}`,
    `InnoDB ${s.innodb === "both" ? "50이 있고 언두 로그에 100" : "100으로 되돌림"}`,
  ].join(" / ");
}
