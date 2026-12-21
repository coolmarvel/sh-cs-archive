import { describe, expect, it } from "vitest";
import { HORIZON, NEED, QUANTUM, Sim, scenarios, type Strategy } from "./frames";

/** 시뮬레이션을 끝까지 돌려 차례들을 돌려준다 */
function play(strategy: Strategy) {
  const sim = new Sim(strategy);
  const turns = [];
  while (sim.ready.length) {
    const turn = sim.turn();
    turns.push(turn);
    sim.settle(turn);
  }
  return { sim, turns };
}

describe("CPU 하나와 잠금 하나 모형", () => {
  it("돌기: 잡힌 잠금 앞에서 슬라이스를 통째로 버린다", () => {
    const { sim, turns } = play("spin");
    expect(turns.map((t) => `${t.who}:${t.kinds.join("")}`)).toEqual([
      "T1:cscscs",
      "T2:spinspinspin",
      "T1:cscscs",
      "T2:spinspinspin",
      "T1:cs",
      "T2:cscs",
    ]);
    expect(sim.t).toBe(15);
    expect(sim.wasted).toBe(2 * QUANTUM);
    expect(sim.switches).toBe(5);
  });

  it("양보: 확인한 한 칸만 버리고 문맥 교환 수는 같다", () => {
    const { sim, turns } = play("yield");
    expect(turns.map((t) => t.end)).toEqual([
      "preempt",
      "yield",
      "preempt",
      "yield",
      "done",
      "done",
    ]);
    expect(sim.t).toBe(11);
    expect(sim.wasted).toBe(2);
    expect(sim.switches).toBe(5);
  });

  it("잠들기: 잠든 T2 는 깨울 때까지 차례를 받지 않는다", () => {
    const { sim, turns } = play("sleep");
    expect(turns.map((t) => t.who)).toEqual(["T1", "T2", "T1", "T1", "T2"]);
    expect(turns[3].woke).toBe("T2");
    expect(sim.t).toBe(10);
    expect(sim.wasted).toBe(1);
    expect(sim.switches).toBe(3);
  });

  it("어느 방식이든 임계 구역 칸 수는 같고, 잠금은 한 번에 하나만 쥔다", () => {
    for (const strategy of ["spin", "yield", "sleep"] as const) {
      const { sim } = play(strategy);
      const cs = sim.cells.filter((c) => c?.kind === "cs");
      expect(cs.length).toBe(NEED.T1 + NEED.T2);
      // 임계 구역 칸은 T1 것이 모두 끝난 뒤에야 T2 것이 나온다
      const firstT2 = sim.cells.findIndex((c) => c?.kind === "cs" && c.who === "T2");
      const lastT1 = sim.cells.map((c) => c?.kind === "cs" && c.who === "T1").lastIndexOf(true);
      expect(firstT2).toBeGreaterThan(lastT1);
      expect(sim.t).toBeLessThanOrEqual(HORIZON);
    }
  });
});

describe("spinlock 장면", () => {
  const [spin, yielding, sleeping] = scenarios("ko");
  const last = (frames: typeof spin.frames) => frames[frames.length - 1].state;

  it("끝 단계는 정리이고 두 스레드 모두 끝났다", () => {
    for (const sc of [spin, yielding, sleeping]) {
      const s = last(sc.frames);
      expect(s.summary).toBe(true);
      expect(s.running).toBeNull();
      expect([...s.done].sort()).toEqual(["T1", "T2"]);
      expect(s.holder).toBeNull();
    }
  });

  it("돌기 장면에서 T2 가 돌 때 잠금은 준비 줄에 있는 T1 이 쥐고 있다", () => {
    const spinning = spin.frames.filter((f) => f.state.running === "T2" && f.state.left.T2 === 2);
    expect(spinning.length).toBe(2);
    for (const f of spinning) {
      expect(f.state.holder).toBe("T1");
      expect(f.state.ready).toEqual(["T1"]);
    }
  });

  it("잠들기 장면에서 T2 는 잠듦에 있다가 T1 이 놓을 때 준비 줄로 간다", () => {
    const states = sleeping.frames.map((f) => f.state);
    expect(states[3].asleep).toEqual(["T2"]);
    expect(states[4].asleep).toEqual([]);
    expect(states[4].ready).toEqual(["T2"]);
    expect(states[4].holder).toBeNull();
  });

  it("두 언어의 상태가 같다", () => {
    const en = scenarios("en");
    scenarios("ko").forEach((s, i) =>
      expect(s.frames.map((f) => f.state)).toEqual(en[i].frames.map((f) => f.state)),
    );
  });
});
