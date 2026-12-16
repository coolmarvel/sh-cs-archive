import { describe, expect, it } from "vitest";
import {
  CAPACITY,
  CODE,
  SCENARIOS,
  SCENARIO_LABELS,
  THREADS,
  bufferFrames,
  permitBalance,
  stateLine,
  type BufferState,
  type SemName,
  type ThreadName,
} from "./frames";

const th = (s: BufferState, n: ThreadName) => s.threads.find((x) => x.name === n)!;
const sem = (s: BufferState, n: SemName) => s.sems.find((x) => x.name === n)!;

describe("바른 순서 (CASE-117)", () => {
  const f = bufferFrames("ordered", "ko");

  it("프레임 17개, 0 은 empty 2 full 0 mutex 1 의 빈 버퍼", () => {
    expect(f).toHaveLength(17);
    expect(stateLine(f[0].state)).toBe(
      "t 0ms; q []; empty 2 full 0 mutex 1; P RUNNABLE; C RUNNABLE",
    );
    expect(f[0].state.monitor).toBeNull();
  });

  it("1 단계 C 가 빈 버퍼에서 full 을 기다린다", () => {
    const s = f[1].state;
    expect(th(s, "C")).toMatchObject({
      state: "WAITING",
      waitsOn: "full",
      holds: [],
      next: 2,
      ran: 2,
    });
    expect(sem(s, "full").waiters).toEqual(["C"]);
  });

  it("6 단계 full.release 의 허가를 기다리던 C 가 곧바로 받아 full 은 0 그대로", () => {
    const s = f[6].state;
    expect(s.items).toEqual([1]);
    expect(sem(s, "full")).toMatchObject({ permits: 0, waiters: [] });
    expect(th(s, "C")).toMatchObject({ state: "RUNNABLE", next: 3 });
    expect(th(s, "P").next).toBe(2);
  });

  it("9 단계 C 는 mutex 를 기다리고, 11 단계 P 가 놓으면 넘겨받는다", () => {
    expect(th(f[9].state, "C")).toMatchObject({ state: "WAITING", waitsOn: "mutex" });
    expect(th(f[9].state, "P").holds).toEqual(["mutex"]);
    expect(th(f[11].state, "C")).toMatchObject({ state: "RUNNABLE", holds: ["mutex"], next: 4 });
    expect(th(f[11].state, "P").holds).toEqual([]);
  });

  it("13 단계 버퍼가 가득 차 P 가 mutex 없이 empty 를 기다린다", () => {
    const s = f[13].state;
    expect(stateLine(s)).toBe(
      "t 13ms; q [1,2]; empty 0 full 1 mutex 0; P WAITING wants empty; C RUNNABLE holds mutex",
    );
    expect(th(s, "P").holds).toEqual([]);
    expect(s.stuck).toBe(false);
  });

  it("16 단계 C 가 1 을 꺼내고 empty.release 로 P 를 깨운다", () => {
    const s = f[16].state;
    expect(stateLine(s)).toBe("t 16ms; q [2]; empty 0 full 1 mutex 1; P RUNNABLE; C RUNNABLE");
    expect(th(s, "C")).toMatchObject({ item: 1, next: 2 });
    expect(th(s, "P").next).toBe(3);
  });

  it("어느 단계에도 버퍼는 칸 수를 넘지 않고, 허가와 진행 중인 칸의 합은 늘 2, 모두 멈추는 일이 없다", () => {
    for (const x of f) {
      expect(x.state.items.length).toBeLessThanOrEqual(CAPACITY);
      expect(permitBalance(x.state)).toBe(CAPACITY);
      expect(x.state.stuck).toBe(false);
      for (const t of x.state.threads) if (t.state === "WAITING") expect(t.holds).toEqual([]);
    }
  });
});

describe("뮤텍스 먼저 (CASE-118)", () => {
  const f = bufferFrames("mutexFirst", "ko");

  it("프레임 5개", () => {
    expect(f).toHaveLength(5);
  });

  it("2 단계 C 가 mutex 를 쥔 채 full 을 기다린다", () => {
    expect(th(f[2].state, "C")).toMatchObject({
      state: "WAITING",
      holds: ["mutex"],
      waitsOn: "full",
    });
    expect(sem(f[2].state, "mutex").permits).toBe(0);
  });

  it("3 단계 P 도 mutex 에서 멈춰 모두 기다린다", () => {
    const s = f[3].state;
    expect(stateLine(s)).toBe(
      "t 3ms; q []; empty 2 full 0 mutex 0; P WAITING wants mutex; C WAITING holds mutex wants full; all waiting",
    );
    expect(s.stuck).toBe(true);
    expect(sem(s, "mutex").waiters).toEqual(["P"]);
  });

  it("4 단계 1초 뒤 덤프는 아무것도 바꾸지 않는다", () => {
    const s = f[4].state;
    expect(s.t).toBe(1003);
    expect(s.dumped).toBe(true);
    expect(s.changed).toEqual(["dumped", "t"]);
    expect(stateLine(s)).toMatch(/; all waiting; no deadlock found$/);
  });

  it("허가의 합은 늘 2 다. 고리는 허가 수가 아니라 잡는 순서에서 생긴다", () => {
    for (const x of f) expect(permitBalance(x.state)).toBe(CAPACITY);
  });
});

describe("if 로 기다림 (CASE-119)", () => {
  const f = bufferFrames("ifWait", "ko");

  it("프레임 15개, 세마포어 없이 모니터만", () => {
    expect(f).toHaveLength(15);
    expect(f[0].state.sems).toEqual([]);
    expect(f[0].state.monitor).toEqual({ owner: null, entry: [], waitSet: [] });
    expect(permitBalance(f[0].state)).toBeNull();
  });

  it("3 단계 C1 이 wait 로 모니터를 놓고 대기 집합에 든다", () => {
    const s = f[3].state;
    expect(th(s, "C1")).toMatchObject({ state: "WAITING", waitsOn: "waitset", holds: [] });
    expect(s.monitor).toEqual({ owner: null, entry: [], waitSet: ["C1"] });
  });

  it("5 단계 C2 는 BLOCKED 로 입구에 선다", () => {
    expect(th(f[5].state, "C2")).toMatchObject({ state: "BLOCKED", waitsOn: "monitor" });
    expect(f[5].state.monitor!.entry).toEqual(["C2"]);
  });

  it("8 단계 notifyAll 로 깨어난 C1 은 P 가 모니터를 쥐고 있어 BLOCKED", () => {
    const s = f[8].state;
    expect(stateLine(s)).toBe(
      "t 8ms; q [1]; monitor P entry C2,C1 waitset -; P RUNNABLE holds q; C1 BLOCKED wants monitor; C2 BLOCKED wants monitor",
    );
  });

  it("9 단계 먼저 와 있던 C2 가 모니터를 얻고 11 단계에 1 을 꺼낸다", () => {
    expect(f[9].state.monitor!.owner).toBe("C2");
    expect(th(f[9].state, "P").state).toBe("TERMINATED");
    expect(th(f[11].state, "C2").item).toBe(1);
    expect(f[11].state.items).toEqual([]);
  });

  it("13 단계 C1 은 if 라 다시 확인하지 않고 remove 줄로 간다", () => {
    expect(th(f[13].state, "C1")).toMatchObject({ state: "RUNNABLE", holds: ["q"], next: 4 });
    expect(f[13].state.items).toEqual([]);
  });

  it("14 단계 빈 버퍼의 remove 가 NoSuchElementException", () => {
    const s = f[14].state;
    expect(stateLine(s)).toBe(
      "t 14ms; q []; monitor - entry - waitset -; P TERMINATED; C1 TERMINATED NoSuchElementException; C2 TERMINATED",
    );
    expect(th(s, "C1").item).toBeNull();
    expect(f.filter((x) => x.state.threads.some((t) => t.error))).toHaveLength(1);
  });

  it("모니터의 주인은 한 번에 하나이고, 주인만 q 를 쥔다", () => {
    for (const x of f) {
      const holders = x.state.threads.filter((t) => t.holds.includes("q")).map((t) => t.name);
      expect(holders).toEqual(x.state.monitor!.owner ? [x.state.monitor!.owner] : []);
      for (const t of x.state.threads) {
        if (t.state === "BLOCKED") expect(x.state.monitor!.entry).toContain(t.name);
        if (t.waitsOn === "waitset") expect(x.state.monitor!.waitSet).toContain(t.name);
      }
    }
  });
});

describe("코드와 줄", () => {
  it("다음 줄과 실행한 줄은 그 스레드 코드 안에 있다", () => {
    for (const sc of SCENARIOS)
      for (const x of bufferFrames(sc, "ko"))
        for (const t of x.state.threads) {
          const n = CODE[sc][t.name]!.length;
          for (const l of [t.next, t.ran]) if (l !== null) expect(l).toBeGreaterThanOrEqual(1);
          for (const l of [t.next, t.ran]) if (l !== null) expect(l).toBeLessThanOrEqual(n);
        }
  });

  it("시나리오마다 스레드와 코드가 맞는다", () => {
    for (const sc of SCENARIOS)
      expect(Object.keys(CODE[sc]).sort()).toEqual([...THREADS[sc]].sort());
  });

  it("코드 한 줄은 25자 이하 (세 칸 배치에서도 12px 고정폭이 들어가도록)", () => {
    for (const sc of SCENARIOS)
      for (const t of THREADS[sc])
        for (const l of CODE[sc][t]!) expect(l.length).toBeLessThanOrEqual(25);
  });
});

describe("문구", () => {
  const banned =
    /[\u2014\u2013\u2190-\u21ff\u27f5-\u27ff\u2460-\u24ff\u2776-\u2793\u{1f300}-\u{1faff}\u2600-\u27bf]/u;

  it.each(["ko", "en"] as const)(
    "모든 단계에 설명이 있고 금지 글자, 굵게가 없다 (%s)",
    (locale) => {
      for (const sc of SCENARIOS) {
        for (const x of bufferFrames(sc, locale)) {
          expect(x.caption.length).toBeGreaterThan(10);
          expect(x.caption).not.toMatch(banned);
          expect(x.caption).not.toMatch(/\*\*/);
        }
        expect(SCENARIO_LABELS[locale][sc]).not.toMatch(banned);
        for (const t of THREADS[sc]) for (const l of CODE[sc][t]!) expect(l).not.toMatch(banned);
      }
    },
  );

  it("한국어: 닫는 괄호 바로 뒤에 조사가 붙지 않고, 설명은 180자 이하, 존댓말로 끝난다", () => {
    for (const sc of SCENARIOS)
      for (const x of bufferFrames(sc, "ko")) {
        expect(x.caption).not.toMatch(/\) ?(을|를|이|가|은|는|와|과|로|으로|에|의)[ .,]/);
        expect(x.caption.length).toBeLessThanOrEqual(180);
        expect(x.caption).toMatch(/니다\.$/);
      }
  });

  it("요약 글자는 두 언어가 같다", () => {
    for (const sc of SCENARIOS) {
      const ko = bufferFrames(sc, "ko").map((x) => stateLine(x.state));
      const en = bufferFrames(sc, "en").map((x) => stateLine(x.state));
      expect(en).toEqual(ko);
    }
  });
});
