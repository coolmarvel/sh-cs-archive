// 확정할 때 로그가 내려가기를 기다리는 것, 기다리지 않는 것, 내리기를 아예 끄는 것 (DB-007).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Who = "T1" | "T2" | "T3" | "T4";

export interface AnswerState {
  kind: "answer";
  alive: boolean;
  txs: readonly {
    who: Who;
    /** none 아직 안 옴, waits 답을 기다림, told 답을 받음, silent 답을 못 받고 꺼짐, betrayed 답을 받았는데 사라짐 */
    state: "none" | "waits" | "told" | "silent" | "betrayed";
    record: "none" | "memory" | "disk";
  }[];
  /** 이번 단계에 내려간 묶음 */
  flushed: readonly Who[];
  /** 눈여겨볼 것 */
  look: Who[];
}

type Item = "log" | "A" | "B";
export interface NoFlushState {
  kind: "no-flush";
  alive: boolean;
  /** 운영체제의 메모리에 있는 것 */
  system: Record<Item, string | null>;
  disk: Record<Item, string | null>;
  saved: Item | null;
  broken: boolean;
}

export type CommitState = AnswerState | NoFlushState;

export class Server {
  private memory: Who[] = [];
  private disk: Who[] = [];
  private state = new Map<Who, AnswerState["txs"][number]["state"]>();
  private on = true;
  private flushed: Who[] = [];

  constructor(
    private readonly all: readonly Who[],
    /** 로그가 내려간 뒤에 답하나 */
    private readonly wait: boolean,
  ) {}
  commit(...who: Who[]) {
    this.memory.push(...who);
    for (const w of who) this.state.set(w, this.wait ? "waits" : "told");
    this.flushed = [];
    return this;
  }
  /** 로그를 끝까지 내린다. 기다리던 쪽은 이때 답을 받는다 */
  flush() {
    this.disk.push(...this.memory);
    for (const w of this.memory) this.state.set(w, "told");
    this.flushed = this.memory;
    this.memory = [];
    return this;
  }
  powerOff() {
    for (const w of this.memory) if (this.state.get(w) === "waits") this.state.set(w, "silent");
    this.memory = [];
    this.flushed = [];
    this.on = false;
    return this;
  }
  /** 다시 켠다. 로그에 있는 것만 되살아난다 */
  powerOn() {
    this.on = true;
    for (const [w, s] of this.state)
      if (s === "told" && !this.disk.includes(w)) this.state.set(w, "betrayed");
    return this;
  }
  view(look: Who[] = []): AnswerState {
    return {
      kind: "answer",
      alive: this.on,
      txs: this.all.map((who) => ({
        who,
        state: this.state.get(who) ?? "none",
        record: this.disk.includes(who) ? "disk" : this.memory.includes(who) ? "memory" : "none",
      })),
      flushed: [...this.flushed],
      look,
    };
  }
}

export function scenarios(locale: Locale): Scenario<CommitState>[] {
  const ko = locale === "ko";
  const make = (
    label: string,
    states: CommitState[],
    captions: string[],
  ): Scenario<CommitState> => ({
    label,
    frames: captions.map((caption, i): Frame<CommitState> => ({ state: states[i], caption })),
  });

  const sync = new Server(["T1", "T2"], true);
  const waits: AnswerState[] = [
    sync.commit("T1").view(),
    sync.flush().view(),
    sync.commit("T2").view(),
    sync.powerOff().view(),
    sync.powerOn().view(["T1"]),
  ];

  const lazy = new Server(["T1", "T2", "T3", "T4"], false);
  const leaves: AnswerState[] = [
    lazy.commit("T1", "T2").view(),
    lazy.flush().view(),
    lazy.commit("T3", "T4").view(),
    lazy.powerOff().view(),
    lazy.powerOn().view(["T3", "T4"]),
    lazy.view(["T1", "T2"]),
  ];

  const log = ko ? "T1 확정" : "T1 commit";
  const start: NoFlushState = {
    kind: "no-flush",
    alive: true,
    system: { log, A: "70", B: "130" },
    disk: { log: null, A: "100", B: "100" },
    saved: null,
    broken: false,
  };
  const saved: NoFlushState = { ...start, disk: { ...start.disk, B: "130" }, saved: "B" };
  const off: NoFlushState = {
    ...saved,
    alive: false,
    system: { log: null, A: null, B: null },
    saved: null,
  };
  const none: NoFlushState[] = [start, saved, off, { ...off, alive: true, broken: true }];

  return [
    make(ko ? "답을 기다리면" : "Wait for it", waits, [
      ko
        ? "T1 이 확정합니다. 기록이 디스크에 내려갈 때까지 답을 기다립니다."
        : "T1 commits. It waits for its answer until the record is on disk.",
      ko
        ? "기록이 내려갔습니다. 그제야 T1 이 '확정했다' 는 답을 받습니다."
        : "The record is on disk. Only now is T1 told that it has committed.",
      ko
        ? "T2 도 확정하려고 기록을 붙이고 답을 기다립니다."
        : "T2 wants to commit as well. It adds its record and waits.",
      ko
        ? "이때 전원이 나갑니다. T2 의 기록이 사라졌고, T2 는 답을 받지 못했습니다."
        : "Then the power goes out. The record of T2 is gone, and T2 never got an answer.",
      ko
        ? "다시 켜니 T1 은 있고 T2 는 없습니다. 답을 받은 것은 그대로 남았습니다."
        : "After the restart T1 is there and T2 is not. What had been answered has been kept.",
    ]),
    make(ko ? "기다리지 않으면" : "Do not wait", leaves, [
      ko
        ? "T1 과 T2 가 확정합니다. 기록을 메모리에 붙이기만 하고 바로 답을 받습니다."
        : "T1 and T2 commit. Their records only go into memory, and the answer comes at once.",
      ko
        ? "조금 뒤, 로그를 내리는 프로세스가 두 기록을 함께 내립니다."
        : "A little later, a background process flushes both records together.",
      ko
        ? "T3 과 T4 도 바로 답을 받았습니다. 둘의 기록은 아직 메모리에만 있습니다."
        : "T3 and T4 have got their answers too. Their records are still only in memory.",
      ko
        ? "이때 전원이 나갑니다. 내려가지 않은 두 기록이 사라집니다."
        : "Then the power goes out. The two records that had not been flushed are gone.",
      ko
        ? "다시 켜니 T3 과 T4 가 없습니다. '확정했다' 는 답을 받았는데도 사라졌습니다."
        : "After the restart T3 and T4 are missing, although they had been told 'committed'.",
      ko
        ? "앞의 T1 과 T2 는 온전합니다. 로그의 끝에서 조금 잃었을 뿐, 데이터는 맞습니다."
        : "T1 and T2 before them are intact. A bit is lost at the end of the log, but the data is sound.",
    ]),
    make(ko ? "내리기를 끄면" : "No flushing at all", none, [
      ko
        ? "내리기를 끄면 로그도 페이지도 운영체제에 넘기기만 하고, 다 내려간 줄 압니다."
        : "Without flushing, the log and the pages are only handed to the system and taken to be on disk.",
      ko
        ? "운영체제는 제 순서대로 저장합니다. 이번에는 페이지 B 가 먼저 내려갔습니다."
        : "The system saves things in an order of its own. This time page B happens to go first.",
      ko
        ? "이때 전원이 나갑니다. 로그와 페이지 A 의 새 값은 저장되지 못했습니다."
        : "Then the power goes out. The log and the new value of page A were never saved.",
      ko
        ? "A 는 100, B 는 130입니다. 없던 돈 30이 생겼고, 로그가 없어 바로잡지 못합니다."
        : "A is 100 and B is 130. That is 30 out of nowhere, and there is no log to set it right.",
    ]),
  ];
}

export function describe(s: CommitState): string {
  if (s.kind === "no-flush") {
    const row = (r: NoFlushState["disk"]) =>
      `로그 ${r.log ?? "없음"}, A ${r.A ?? "없음"}, B ${r.B ?? "없음"}`;
    return [
      s.alive ? null : "꺼짐",
      `운영체제의 메모리: ${row(s.system)}`,
      `저장 장치: ${row(s.disk)}`,
      s.broken ? "어긋남" : null,
    ]
      .filter(Boolean)
      .join(" / ");
  }
  const state = {
    none: "아직",
    waits: "답을 기다림",
    told: "답을 받음",
    silent: "답을 못 받음",
    betrayed: "답을 받았는데 없음",
  };
  const record = { none: "없음", memory: "메모리", disk: "디스크" };
  return [
    s.alive ? null : "꺼짐",
    ...s.txs.map((t) => `${t.who} ${state[t.state]}, 기록 ${record[t.record]}`),
    s.look.length ? `보는 것 ${s.look.join(" ")}` : null,
  ]
    .filter(Boolean)
    .join(" / ");
}
