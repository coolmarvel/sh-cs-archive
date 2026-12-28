// 체크포인트: 고친 페이지를 모두 내리고, 되살릴 때 로그의 어디부터 다시 할지 적어 둔다 (DB-007).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export interface LogItem {
  id: number;
  kind: "change" | "commit" | "checkpoint";
  tx: string;
  page?: string;
  value?: string;
}

/** 체크포인트 하나를 따라가는 그림 */
export interface OneState {
  kind: "one";
  pages: { name: string; memory: string; disk: string }[];
  log: LogItem[];
  /** 디스크에 적혀 있는 '다시 할 곳'. 앞에서부터 센 기록의 수 */
  redo: number;
  /** 하는 중인 체크포인트가 시작할 때 적어 둔 자리. 아직 메모리에만 있다 */
  noted: number | null;
  phase: "before" | "running" | "finished";
  /** 이번 단계에 내린 페이지 */
  wrote: string | null;
  look: string | null;
}

/** 자주 할 때와 드물게 할 때를 견주는 그림 */
export interface RateState {
  kind: "rate";
  changes: readonly string[];
  rows: {
    every: number;
    /** 체크포인트가 끝나 더는 필요 없는 기록의 수 */
    done: number;
    /** 지금까지 내린 페이지 수 */
    written: number;
    /** 이번 단계에 체크포인트를 했나 */
    now: boolean;
  }[];
}

export type CheckpointState = OneState | RateState;

/** 로그는 확정할 때마다 내린다고 치고 디스크의 로그만 센다 */
export class Database {
  private memory = new Map<string, string>();
  private disk = new Map<string, string>();
  private log: LogItem[] = [];
  private redo = 0;
  private noted: number | null = null;
  private phase: OneState["phase"] = "before";

  constructor(pages: Readonly<Record<string, string>>) {
    for (const [name, value] of Object.entries(pages)) {
      this.memory.set(name, value);
      this.disk.set(name, value);
    }
  }
  private add(item: Omit<LogItem, "id">) {
    this.log.push({ id: this.log.length, ...item });
    return this;
  }
  change(tx: string, page: string, value: string) {
    this.memory.set(page, value);
    return this.add({ kind: "change", tx, page, value });
  }
  commit(tx: string) {
    return this.add({ kind: "commit", tx });
  }
  /** 시작: 지금 로그의 끝을 적어 둔다 */
  begin() {
    this.noted = this.log.length;
    this.phase = "running";
    return this;
  }
  write(page: string) {
    this.disk.set(page, this.memory.get(page)!);
    return this;
  }
  /** 끝: 체크포인트 기록을 붙이고, 다시 할 곳을 적어 둔 자리로 옮긴다 */
  finish() {
    this.add({ kind: "checkpoint", tx: "" });
    this.redo = this.noted!;
    this.noted = null;
    this.phase = "finished";
    return this;
  }
  /** 지금 꺼졌다고 치고 되살린 값: 디스크의 페이지에 from 부터의 기록을 다시 한다 */
  recovered(from = this.redo) {
    const pages = new Map(this.disk);
    for (const r of this.log.slice(from)) if (r.page) pages.set(r.page, r.value!);
    return [...pages.values()];
  }
  view(part: Partial<OneState> = {}): OneState {
    return {
      kind: "one",
      pages: [...this.memory].map(([name, value]) => ({
        name,
        memory: value,
        disk: this.disk.get(name)!,
      })),
      log: [...this.log],
      redo: this.redo,
      noted: this.noted,
      phase: this.phase,
      wrote: null,
      look: null,
      ...part,
    };
  }
}

/** 차례로 들어오는 열두 변경이 고친 페이지. A 는 자꾸 고치는 페이지다 */
export const CHANGES = ["A", "B", "A", "A", "A", "C", "A", "A", "A", "B", "A", "A"] as const;

/** 앞에서 count 개까지 들어왔고, every 개마다 체크포인트를 했을 때 */
export function rate(every: number, count: number, checkpointed: number) {
  let written = 0;
  for (let end = every; end <= checkpointed; end += every)
    written += new Set(CHANGES.slice(end - every, end)).size;
  return { every, done: checkpointed, written, left: count - checkpointed };
}

export function scenarios(locale: Locale): Scenario<CheckpointState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: CheckpointState[],
    captions: string[],
  ): Scenario<CheckpointState> => ({
    label,
    frames: captions.map((caption, i): Frame<CheckpointState> => ({ state: states[i], caption })),
  });
  const start = () =>
    new Database({ A: "100", B: "100", C: "100" })
      .change("T1", "A", "70")
      .change("T1", "B", "130")
      .commit("T1");

  const one = start();
  const once: OneState[] = [one.view()];
  once.push(one.begin().view());
  once.push(one.write("A").view({ wrote: "A" }));
  once.push(one.write("B").view({ wrote: "B" }));
  once.push(one.finish().view());

  const two = start().begin();
  const meanwhile: OneState[] = [two.view()];
  two.write("A").change("T2", "C", "90").commit("T2");
  meanwhile.push(two.view({ wrote: "A" }));
  meanwhile.push(two.write("B").view({ wrote: "B" }));
  meanwhile.push(two.finish().view());
  meanwhile.push(two.view({ look: "C" }));

  const compare = (count: number, often: number, seldom: number, now: [boolean, boolean]) => {
    const rows = [rate(4, count, often), rate(12, count, seldom)];
    return {
      kind: "rate" as const,
      changes: CHANGES.slice(0, count),
      rows: rows.map(({ every, done, written }, i) => ({ every, done, written, now: now[i] })),
    };
  };
  const often: RateState[] = [
    compare(0, 0, 0, [false, false]),
    compare(4, 0, 0, [false, false]),
    compare(4, 4, 0, [true, false]),
    compare(8, 8, 0, [true, false]),
    compare(12, 8, 0, [false, false]),
    compare(12, 12, 12, [true, true]),
  ];

  return [
    make(ko ? "체크포인트 한 번" : "One checkpoint", once, [
      ko
        ? "T1 이 확정했습니다. 로그는 디스크에 있고, 고친 A 와 B 는 메모리에만 있습니다."
        : "T1 has committed. Its log is on disk, but the changed pages A and B are only in memory.",
      ko
        ? "체크포인트가 시작됩니다. 먼저 지금 로그의 끝이 어디인지 적어 둡니다."
        : "A checkpoint starts. First it notes where the log ends right now.",
      ko
        ? "메모리에만 있던 페이지를 디스크에 내립니다. A 부터 내렸습니다."
        : "It writes the pages that were only in memory to disk. A goes first.",
      ko
        ? "B 도 내렸습니다. 로그의 세 기록이 한 일은 이제 디스크의 페이지에 다 있습니다."
        : "B is down as well. Everything the three log records did is now in the pages on disk.",
      ko
        ? "끝났다는 기록을 붙이고 '다시 할 곳' 을 옮깁니다. 그 앞의 로그는 이제 필요 없습니다."
        : "It logs that it is done and moves 'redo from'. The log before that point is no longer needed.",
    ]),
    make(ko ? "그 사이에 바뀌면" : "Changes meanwhile", meanwhile, [
      ko
        ? "체크포인트가 막 시작됐습니다. 시작한 자리를 적어 두었고, A 와 B 를 내릴 차례입니다."
        : "A checkpoint has just started. It has noted its starting point. A and B are waiting to go down.",
      ko
        ? "A 를 내리는 사이에 T2 가 C 를 90으로 고치고 확정했습니다. 기록 둘이 더 붙었습니다."
        : "While A goes down, T2 changes C to 90 and commits. Two more records join the log.",
      ko
        ? "B 도 내렸습니다. C 는 시작한 뒤에 바뀌었으니 이번에 내리지 않아도 됩니다."
        : "B is down as well. C changed after the start, so this checkpoint may leave it.",
      ko
        ? "끝났습니다. '다시 할 곳' 은 로그의 끝이 아니라, 시작할 때 적어 둔 자리로 갑니다."
        : "Done. 'Redo from' moves to the point noted at the start, not to the end of the log.",
      ko
        ? "디스크의 C 는 아직 100입니다. 지금 꺼져도, 그 자리부터 다시 하면 90이 됩니다."
        : "C on disk still says 100. If the power went now, redoing from that point would make it 90.",
    ]),
    make(ko ? "자주와 드물게" : "Often or seldom", often, [
      ko
        ? "같은 변경 열둘이 차례로 옵니다. 위는 넷마다, 아래는 열둘마다 체크포인트를 합니다."
        : "The same twelve changes arrive. The top row has a checkpoint every four, the bottom every twelve.",
      ko
        ? "넷이 왔습니다. 칸의 글자는 고친 페이지입니다. 지금 꺼지면 둘 다 넷을 다시 합니다."
        : "Four are in. Each box names the page it changed. After a crash now, both would redo four.",
      ko
        ? "위만 체크포인트를 합니다. A 와 B 를 내렸으니 앞의 넷은 이제 필요 없습니다."
        : "Only the top has a checkpoint. A and B are written, so its first four are no longer needed.",
      ko
        ? "넷이 더 왔고, 위는 또 체크포인트를 했습니다. 자꾸 바뀌는 A 를 다시 내렸습니다."
        : "Four more, and the top has another checkpoint. A keeps changing, so it is written again.",
      ko
        ? "마지막 넷이 왔습니다. 지금 꺼지면 위는 넷만, 아래는 열둘을 다시 해야 합니다."
        : "The last four are in. After a crash now, the top would redo four and the bottom twelve.",
      ko
        ? "둘 다 체크포인트를 했습니다. 내린 페이지는 위가 여섯, 아래가 셋입니다."
        : "Both have their checkpoint. The top has written six pages, the bottom three.",
    ]),
  ];
}

export function describe(s: CheckpointState): string {
  if (s.kind === "rate")
    return s.rows
      .map(
        (r) =>
          `${r.every}개마다: 변경 ${s.changes.length}, 내린 페이지 ${r.written}, 지금 꺼지면 다시 할 기록 ${s.changes.length - r.done}`,
      )
      .join(" / ");
  const pages = s.pages.map((p) => `${p.name} 메모리 ${p.memory} 디스크 ${p.disk}`).join(", ");
  const log = s.log
    .map((r) =>
      r.kind === "change"
        ? `${r.page}=${r.value}`
        : r.kind === "commit"
          ? `${r.tx} 확정`
          : "체크포인트",
    )
    .join(" ");
  const phase = { before: "아직", running: "하는 중", finished: "끝남" }[s.phase];
  return [
    pages,
    `로그 ${log}`,
    `다시 할 곳 ${s.redo}번째 기록 뒤`,
    s.noted === null ? null : `시작한 자리 ${s.noted}번째 기록 뒤`,
    `체크포인트 ${phase}`,
  ]
    .filter(Boolean)
    .join(" / ");
}
