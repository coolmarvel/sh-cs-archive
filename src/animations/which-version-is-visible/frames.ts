// 스냅숏으로 버전 고르기 (DB-005). 스냅숏은 표를 베낀 것이 아니라, 찍을 때 누가 끝났는지를 적은 것이다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import {
  VersionStore,
  type Fate,
  type Snapshot,
  type Version,
} from "../row-versions/version-store";

/** 스냅숏에 적힌 말. later 는 찍을 때 아직 쓰이지 않은 번호다 */
export type Noted = "done" | "running" | "later";

export interface PickState {
  versions: readonly Version[];
  /** 번호마다의 지금 상태. 아직 쓰이지 않은 번호는 null */
  now: readonly { id: number; fate: Fate | null }[];
  /** 스냅숏에 적힌 상태. 아직 찍지 않았으면 null */
  snap: readonly { id: number; noted: Noted }[] | null;
  /** 이번에 살피는 버전의 자리와, 번호 둘을 스냅숏에서 찾은 결과 */
  look: { slot: number; born: Noted; died: Noted | null } | null;
  /** 지금까지 판정한 버전: 자리마다 보이나 */
  verdict: Readonly<Record<number, boolean>>;
  /** 방금 바뀐 것 */
  fresh: "now" | "snap" | null;
}

export const note = (id: number, snap: Snapshot): Noted =>
  id >= snap.limit ? "later" : snap.running.includes(id) ? "running" : "done";

class Desk {
  readonly db = new VersionStore(11);
  private snap: Snapshot | null = null;
  private verdict: Record<number, boolean> = {};
  constructor(
    private ids: readonly number[],
    rows: readonly string[],
  ) {
    const first = this.db.begin();
    for (const row of rows) this.db.insert(first, row, 100);
    this.db.commit(first);
  }
  view(part: Partial<PickState> = {}): PickState {
    const fates = this.db.allFates();
    return {
      versions: this.db.versions(),
      now: this.ids.map((id) => ({ id, fate: fates.find((f) => f.id === id)?.fate ?? null })),
      snap: this.snap && this.ids.map((id) => ({ id, noted: note(id, this.snap!) })),
      look: null,
      verdict: { ...this.verdict },
      fresh: null,
      ...part,
    };
  }
  shoot(part: Partial<PickState> = { fresh: "snap" }) {
    this.snap = this.db.snapshot();
    this.verdict = {};
    return this.view(part);
  }
  /** 버전 하나를 스냅숏으로 판정한다 */
  judge(slot: number) {
    const v = this.db.versions().find((x) => x.slot === slot)!;
    this.verdict[slot] = this.db.sees(v, this.snap!);
    return this.view({
      look: {
        slot,
        born: note(v.born, this.snap!),
        died: v.died === null ? null : note(v.died, this.snap!),
      },
    });
  }
  /** 한 줄의 버전을 모두 판정한다 */
  read(...rows: string[]) {
    this.verdict = {};
    for (const v of this.db.versions())
      if (rows.includes(v.row)) this.verdict[v.slot] = this.db.sees(v, this.snap!);
    return this.view();
  }
}

/** A 와 B 를 13번과 12번이 고쳤고, 13번만 확정한 순간 */
function moment() {
  const d = new Desk([11, 12, 13, 14], ["A", "B"]);
  const t12 = d.db.begin();
  d.db.update(t12, "B", 80);
  const t13 = d.db.begin();
  d.db.update(t13, "A", 70);
  d.db.commit(t13);
  return { d, t12 };
}

export function scenarios(locale: Locale): Scenario<PickState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: PickState[], captions: string[]): Scenario<PickState> => ({
    label,
    frames: captions.map((caption, i): Frame<PickState> => ({ state: states[i], caption })),
  });

  const one = moment().d;
  const pick = [
    one.view(),
    one.shoot(),
    one.judge(0),
    one.judge(1),
    one.judge(2),
    one.judge(3),
    one.view(),
  ];

  const { d: two, t12 } = moment();
  two.shoot();
  const after = [two.view()];
  two.db.commit(t12);
  after.push(two.view({ fresh: "now" }), two.read("B"), two.shoot(), two.read("B"));

  const solo = new Desk([11, 12], ["A"]);
  const late = [solo.shoot()];
  const t = solo.db.begin();
  solo.db.update(t, "A", 70);
  solo.db.commit(t);
  late.push(solo.view({ fresh: "now" }), solo.judge(0), solo.judge(1), solo.view());

  return [
    make(ko ? "스냅숏으로 고르기" : "Choosing with a snapshot", pick, [
      ko
        ? "A 와 B 의 버전이 둘씩 있습니다. 12번이 B 를 80 으로, 13번이 A 를 70 으로 고쳤습니다."
        : "A and B have two versions each. Number 12 changed B to 80, and number 13 changed A to 70.",
      ko
        ? "T3 이 읽으려고 스냅숏을 찍습니다. 표가 아니라, 지금 누가 끝났는지를 베껴 둡니다."
        : "T3 wants to read and takes a snapshot. It copies not the table, but who is done right now.",
      ko
        ? "A 100 을 봅니다. 넣은 11번도 지운 13번도 확정했습니다. 지워진 버전이라 안 보입니다."
        : "Look at A 100. Both 11, which added it, and 13, which deleted it, had committed. It is not visible.",
      ko
        ? "B 100 을 봅니다. 지운 12번은 아직 하는 중이니 지우지 않은 셈입니다. 보입니다."
        : "Look at B 100. Its deleter, 12, is still running, so the delete does not count. It is visible.",
      ko
        ? "B 80 은 넣은 12번이 아직 끝나지 않았습니다. 없는 셈 칩니다."
        : "B 80 was added by 12, which is not done. It is treated as if it were not there.",
      ko
        ? "A 70 은 넣은 13번이 확정했고 지운 쪽이 없습니다. 보입니다."
        : "A 70 was added by 13, which had committed, and nobody has deleted it. It is visible.",
      ko
        ? "T3 이 읽은 것은 A 70 과 B 100 입니다. 버전마다 번호 둘을 스냅숏과 상태에서 찾아 골랐습니다."
        : "T3 reads A 70 and B 100. For each version, it looked up two numbers in the snapshot and the status.",
    ]),
    make(ko ? "그 뒤에 확정하면" : "A commit afterwards", after, [
      ko
        ? "같은 순간입니다. T3 의 스냅숏에는 12번이 하는 중이라고 적혀 있습니다."
        : "The same moment. T3's snapshot says that 12 is still running.",
      ko
        ? "12번이 확정합니다. 지금의 상태는 바뀌지만, 찍어 둔 스냅숏은 그대로입니다."
        : "Number 12 commits. The current status changes, but the snapshot stays as it was taken.",
      ko
        ? "같은 스냅숏으로 B 를 읽으면 여전히 100 입니다. REPEATABLE READ 가 이렇게 합니다."
        : "Read B with the same snapshot and it is still 100. REPEATABLE READ works like this.",
      ko
        ? "이번에는 스냅숏을 새로 찍습니다. 이제 12번도 끝났다고 적힙니다."
        : "Now T3 takes a new snapshot. This one says that 12 is done, too.",
      ko
        ? "새 스냅숏으로 읽으니 B 는 80 입니다. READ COMMITTED 는 문장마다 새로 찍습니다."
        : "With the new snapshot, B is 80. READ COMMITTED takes a new one for every statement.",
    ]),
    make(ko ? "늦게 온 번호" : "A number that came later", late, [
      ko
        ? "이번에는 A 하나뿐입니다. T3 이 스냅숏을 찍습니다. 12번은 아직 쓰인 적이 없습니다."
        : "Now there is only A. T3 takes a snapshot. Number 12 has not been used yet.",
      ko
        ? "그 뒤에 12번이 와서 A 를 70 으로 고치고, 확정까지 마쳤습니다."
        : "After that, number 12 arrives, changes A to 70 and commits.",
      ko
        ? "A 100 을 봅니다. 지운 12번은 찍을 때 없던 번호라 끝나지 않은 것으로 칩니다. 보입니다."
        : "Look at A 100. Its deleter, 12, did not exist back then, so it counts as not done. It is visible.",
      ko
        ? "A 70 은 넣은 쪽이 그 12번입니다. 보이지 않습니다."
        : "A 70 was added by that same 12, so it is not visible.",
      ko
        ? "T3 에게 A 는 100 입니다. 스냅숏 뒤에 온 일은 확정했더라도 보이지 않습니다."
        : "For T3, A is 100. What came after the snapshot is not seen, even if it has committed.",
    ]),
  ];
}

export function describe(s: PickState): string {
  const page = s.versions
    .map((v) => {
      const seen = s.verdict[v.slot];
      return `${v.row} ${v.value} (넣은 ${v.born}, 지운 ${v.died ?? "없음"})${seen === undefined ? "" : seen ? " 보임" : " 안 보임"}`;
    })
    .join(", ");
  const snap = s.snap
    ? s.snap
        .map((x) => `${x.id} ${{ done: "끝남", running: "하는 중", later: "아직" }[x.noted]}`)
        .join(", ")
    : "없음";
  return `${page} / 스냅숏: ${snap}`;
}
