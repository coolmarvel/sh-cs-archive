// 언두 로그: 줄은 그 자리에서 고치고 옛 값은 따로 이어 적는다 (DB-005). MySQL 의 InnoDB 다.
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";
import { UndoRow, type Past } from "./undo-row";

export type Who = "T1" | "T2" | "T3" | "T4";
export type Doing = "waits" | "keeps" | "writes" | "commits" | "reads" | "undoes" | "undone";

export interface UndoState {
  row: { value: number; by: number };
  /** 새것이 앞. 0번이 줄에서 바로 이어진다 */
  past: readonly Past[];
  actor: { who: Who; doing: Doing; /** 0 은 표의 줄, 1과 2는 언두 로그의 자리 */ at: number };
  /** 읽는 쪽이 들른 곳마다 보이나 */
  seen: Readonly<Record<number, boolean>>;
  /** 읽는 쪽의 스냅숏에서 끝나 있던 가장 큰 번호 */
  upto: number | null;
}

export function scenarios(locale: Locale): Scenario<UndoState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: UndoState[], captions: string[]): Scenario<UndoState> => ({
    label,
    frames: captions.map((caption, i): Frame<UndoState> => ({ state: states[i], caption })),
  });
  const view = (
    r: UndoRow,
    who: Who,
    doing: Doing,
    at = 0,
    part: Partial<UndoState> = {},
  ): UndoState => ({
    row: r.row(),
    past: r.past(),
    actor: { who, doing, at },
    seen: {},
    upto: null,
    ...part,
  });

  const c = new UndoRow(100, 11);
  const change = [view(c, "T1", "waits")];
  c.keep();
  change.push(view(c, "T1", "keeps", 1));
  c.write(12, 80);
  change.push(view(c, "T1", "writes"));
  change.push(view(c, "T1", "commits"));
  c.keep();
  c.write(13, 60);
  change.push(view(c, "T2", "writes"));

  const read = [view(c, "T3", "waits", 0, { upto: 11 })];
  const seen: Record<number, boolean> = {};
  for (const step of c.walk(12)) {
    seen[step.at] = step.seen;
    read.push(view(c, "T3", "reads", step.at, { upto: 11, seen: { ...seen } }));
  }
  read.push(view(c, "T4", "reads", 0, { upto: 13, seen: { 0: c.walk(14)[0].seen } }));

  const u = new UndoRow(100, 11);
  for (const x of [80, 60]) {
    u.keep();
    u.write(12, x);
  }
  const back = [view(u, "T1", "waits")];
  u.undoOne();
  back.push(view(u, "T1", "undoes"));
  u.undoOne();
  back.push(view(u, "T1", "undoes"));
  back.push(view(u, "T1", "undone"));

  return [
    make(ko ? "고치면" : "An update", change, [
      ko
        ? "표에는 A 의 가장 새 값 하나만 있습니다. 100 이고, 11번이 쓴 값입니다."
        : "The table holds only the newest value of A. It is 100, and number 11 wrote it.",
      ko
        ? "T1(12번)이 80 으로 고치려 합니다. 먼저 옛 값 100 을 언두 로그에 적습니다."
        : "T1 (number 12) is about to make it 80. First it writes the old value, 100, to the undo log.",
      ko
        ? "그다음 표의 줄을 그 자리에서 80 으로 바꿉니다. 줄에서 옛 값으로 이어집니다."
        : "Then it changes the row in place to 80. The row now points to the old value.",
      ko
        ? "T1 이 확정합니다. 줄에는 이미 새 값이 있으니 옮겨 적을 것이 없습니다."
        : "T1 commits. The new value is already in the row, so there is nothing to move.",
      ko
        ? "T2(13번)가 60 으로 고칩니다. 80 도 로그에 적혀, 100 까지 이어진 사슬이 됩니다."
        : "T2 (number 13) makes it 60. The 80 goes to the log as well, in a chain that leads to 100.",
    ]),
    make(ko ? "옛 스냅숏으로 읽으면" : "Reading an old snapshot", read, [
      ko
        ? "T3 이 스냅숏을 찍은 뒤에 12번과 13번이 차례로 고치고 확정했습니다."
        : "After T3 took its snapshot, 12 and 13 changed A one after the other and committed.",
      ko
        ? "T3 이 표의 줄을 봅니다. 60 은 13번이 쓴 값이라 T3 의 스냅숏에는 없는 값입니다."
        : "T3 looks at the row. The 60 was written by 13, which does not count in the snapshot.",
      ko
        ? "언두 로그로 한 걸음 거슬러 갑니다. 80 을 쓴 12번도 스냅숏보다 뒤입니다."
        : "One step back in the undo log. The 80 was written by 12, still later than the snapshot.",
      ko
        ? "한 걸음 더 갑니다. 100 을 쓴 11번은 끝나 있었습니다. T3 은 100 을 읽습니다."
        : "One more step. The 100 was written by 11, which was done by then. T3 reads 100.",
      ko
        ? "지금 스냅숏을 찍은 T4 는 표의 줄에서 바로 60 을 읽습니다. 거슬러 가지 않습니다."
        : "T4 has just taken its snapshot. It reads 60 straight from the row, with no steps back.",
    ]),
    make(ko ? "되돌리면" : "A rollback", back, [
      ko
        ? "T1(12번)이 A 를 80 으로, 다시 60 으로 고쳤습니다. 아직 확정하지 않았습니다."
        : "T1 (number 12) has made A 80 and then 60. It has not committed.",
      ko
        ? "T1 이 되돌립니다. 가장 나중에 적은 옛 값 80 부터 줄에 되살립니다."
        : "T1 rolls back. It starts with the old value written last and puts 80 back into the row.",
      ko
        ? "그다음 100 을 되살립니다. 고친 횟수만큼 이 일을 되풀이합니다."
        : "Then it puts 100 back. It repeats this as many times as it made changes.",
      ko
        ? "처음으로 돌아왔습니다. 많이 고쳤을수록 되돌리는 데 오래 걸립니다."
        : "A is back to where it started. The more was changed, the longer a rollback takes.",
    ]),
  ];
}

export function describe(s: UndoState): string {
  const log = s.past.map((p) => `${p.value}(${p.by})`).join(" <- ") || "없음";
  const seen = Object.entries(s.seen)
    .map(([at, ok]) => `${at} ${ok ? "보임" : "안 보임"}`)
    .join(", ");
  return `줄 ${s.row.value}(${s.row.by}) / 언두 로그 ${log} / ${s.actor.who} ${s.actor.doing} ${s.actor.at}${seen ? ` / ${seen}` : ""}`;
}
