// 한 번 내릴 때 그때까지 붙은 기록을 모두 싣는다. 몰려올수록 확정 하나에 드는 내리기가 준다 (DB-007).
import type { Locale } from "@/lib/i18n/config";
import type { Scenario } from "@/components/stage/scenario";
import type { Frame } from "@/lib/player/player";

export type Who = "T1" | "T2" | "T3" | "T4";

export interface GroupState {
  txs: readonly {
    who: Who;
    /** none 아직 안 옴, waits 기록을 붙이고 답을 기다림, committed 답을 받음 */
    state: "none" | "waits" | "committed";
    record: "none" | "memory" | "disk";
  }[];
  /** 지금 내려가는 묶음 */
  batch: readonly Who[];
  /** 나서서 내리는 쪽 */
  leader: Who | null;
  /** 일부러 기다리는 중 */
  holding: boolean;
  flushes: number;
}

class Line {
  private state = new Map<Who, GroupState["txs"][number]>();
  private batch: Who[] = [];
  private leader: Who | null = null;
  private holding = false;
  private flushes = 0;
  constructor(who: readonly Who[]) {
    for (const w of who) this.state.set(w, { who: w, state: "none", record: "none" });
  }
  arrive(...who: Who[]) {
    for (const w of who) this.state.set(w, { who: w, state: "waits", record: "memory" });
    return this;
  }
  /** 앞선 쪽이 일부러 조금 기다린다 */
  hold(leader: Who) {
    this.leader = leader;
    this.holding = true;
    return this;
  }
  /** 지금까지 붙은 기록을 모두 싣고 내리기 시작한다 */
  start(leader: Who) {
    this.leader = leader;
    this.holding = false;
    this.batch = [...this.state.values()].filter((t) => t.record === "memory").map((t) => t.who);
    this.flushes += 1;
    return this;
  }
  /** 다 내려갔다. 실린 쪽이 모두 답을 받는다 */
  finish() {
    for (const w of this.batch) this.state.set(w, { who: w, state: "committed", record: "disk" });
    this.batch = [];
    this.leader = null;
    return this;
  }
  view(): GroupState {
    return {
      txs: [...this.state.values()],
      batch: [...this.batch],
      leader: this.leader,
      holding: this.holding,
      flushes: this.flushes,
    };
  }
}

export function scenarios(locale: Locale): Scenario<GroupState>[] {
  const ko = locale === "ko";
  const make = (label: string, states: GroupState[], captions: string[]): Scenario<GroupState> => ({
    label,
    frames: captions.map((caption, i): Frame<GroupState> => ({ state: states[i], caption })),
  });

  const a = new Line(["T1", "T2", "T3"]);
  const apart = [
    a.arrive("T1").start("T1").view(),
    a.finish().view(),
    a.arrive("T2").start("T2").view(),
    a.finish().arrive("T3").start("T3").view(),
    a.finish().view(),
  ];

  const b = new Line(["T1", "T2", "T3", "T4"]);
  const crowd = [
    b.arrive("T1").start("T1").view(),
    b.arrive("T2", "T3", "T4").view(),
    b.finish().view(),
    b.start("T2").view(),
    b.finish().view(),
  ];

  const c = new Line(["T1", "T2", "T3"]);
  const delay = [
    c.arrive("T1").hold("T1").view(),
    c.arrive("T2", "T3").view(),
    c.start("T1").view(),
    c.finish().view(),
  ];

  return [
    make(ko ? "띄엄띄엄 오면" : "One by one", apart, [
      ko
        ? "T1 이 확정 기록을 붙이고 로그를 내립니다. 다 내려갈 때까지 기다립니다."
        : "T1 adds its commit record and flushes the log. It waits until the flush is done.",
      ko
        ? "다 내려갔습니다. T1 이 '확정했다' 는 답을 받습니다. 한 번 내렸습니다."
        : "The flush is done and T1 is told that it has committed. That was one flush.",
      ko
        ? "그 뒤에 T2 가 왔습니다. 앞의 내리기는 이미 끝났으니 새로 내립니다."
        : "T2 arrives after that. The first flush is over, so it needs a new one.",
      ko
        ? "T2 가 끝난 뒤 T3 이 왔습니다. 또 새로 내립니다."
        : "T3 arrives after T2 has finished. Again it takes a new flush.",
      ko
        ? "확정 셋에 세 번 내렸습니다. 띄엄띄엄 오면 하나에 한 번씩입니다."
        : "Three commits took three flushes. Spread out like this, each commit pays for its own.",
    ]),
    make(ko ? "몰려오면" : "All at once", crowd, [
      ko ? "T1 의 기록이 내려가는 중입니다." : "The record of T1 is on its way to disk.",
      ko
        ? "그 사이에 T2, T3, T4 도 기록을 붙였습니다. 이미 떠난 내리기에는 타지 못합니다."
        : "Meanwhile T2, T3 and T4 add their records. The flush has already left without them.",
      ko
        ? "첫 내리기가 끝났습니다. T1 이 답을 받고, 셋은 아직 기다립니다."
        : "The first flush is done. T1 has its answer. The other three are still waiting.",
      ko
        ? "T2 가 나서서 로그를 끝까지 내립니다. T3 과 T4 의 기록도 함께 실립니다."
        : "T2 flushes the log to its very end, so the records of T3 and T4 go down with it.",
      ko
        ? "셋이 한꺼번에 답을 받습니다. 확정 넷에 두 번만 내렸습니다."
        : "All three get their answer together. Four commits took only two flushes.",
    ]),
    make(ko ? "조금 기다리면" : "Wait a little", delay, [
      ko
        ? "T1 이 기록을 붙였습니다. 바로 내리지 않고 아주 조금 기다려 봅니다."
        : "T1 has added its record. Instead of flushing at once, it holds on for a moment.",
      ko
        ? "그 사이에 T2 와 T3 이 기록을 붙였습니다."
        : "In that moment T2 and T3 add their records.",
      ko
        ? "이제 내립니다. 셋의 기록이 한 번에 실립니다."
        : "Now T1 flushes, and all three records go down at once.",
      ko
        ? "확정 셋에 한 번입니다. 대신 T1 은 기다린 만큼 늦게 답을 받았습니다."
        : "Three commits, one flush. The price: T1 got its answer later, because it had held on.",
    ]),
  ];
}

export function describe(s: GroupState): string {
  const word = { none: "아직 안 옴", waits: "기다림", committed: "확정" };
  const done = s.txs.filter((t) => t.state === "committed").length;
  return [
    s.txs.map((t) => `${t.who} ${word[t.state]}`).join(", "),
    s.batch.length ? `내리는 중: ${s.batch.join(", ")}` : null,
    s.holding ? `${s.leader}: 일부러 기다림` : null,
    `확정 ${done}, 내린 횟수 ${s.flushes}`,
  ]
    .filter(Boolean)
    .join(" / ");
}
