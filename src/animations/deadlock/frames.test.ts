import { describe, expect, it } from "vitest";
import {
  CODE,
  SCENARIOS,
  SCENARIO_LABELS,
  deadlockFrames,
  findCycle,
  stateLine,
  type DeadlockState,
  type ThreadName,
  type WaitEdge,
} from "./frames";

const th = (s: DeadlockState, n: ThreadName) => s.threads.find((x) => x.name === n)!;
const lock = (s: DeadlockState, n: "A" | "B") => s.locks.find((x) => x.name === n)!;

describe("반대 순서 (CASE-114)", () => {
  const f = deadlockFrames("opposite", "ko");

  it("프레임 6개, 0 은 모두 비어 있음", () => {
    expect(f).toHaveLength(6);
    expect(f[0].state.locks.every((l) => l.owner === null)).toBe(true);
    expect(f[0].state.edges).toEqual([]);
  });

  it("1, 2 단계에 각자 첫 잠금을 얻는다", () => {
    expect(lock(f[1].state, "A").owner).toBe("T1");
    expect(lock(f[2].state, "B").owner).toBe("T2");
    expect(th(f[2].state, "T1").holds).toEqual(["A"]);
    expect(th(f[2].state, "T2").holds).toEqual(["B"]);
  });

  it("3 단계 T1 이 B 에서 멈추고 화살표 하나, 고리는 아직 없음", () => {
    const s = f[3].state;
    expect(th(s, "T1")).toMatchObject({ state: "WAITING", waitsFor: "B", holds: ["A"], next: 2 });
    expect(s.edges).toEqual([{ from: "T1", to: "T2", lock: "B", timed: false }]);
    expect(s.cycle).toBeNull();
    expect(lock(s, "B").waiters).toEqual(["T1"]);
  });

  it("4 단계 고리 T1 > T2 > T1", () => {
    const s = f[4].state;
    expect(th(s, "T2")).toMatchObject({ state: "WAITING", waitsFor: "A", holds: ["B"] });
    expect(s.cycle).toEqual(["T1", "T2"]);
    expect(stateLine(s)).toBe(
      "t 4ms; T1 WAITING holds A wants B; T2 WAITING holds B wants A; edges T1>T2,T2>T1; cycle T1>T2>T1",
    );
  });

  it("5 단계 검사기가 찾지만 아무도 풀리지 않는다", () => {
    const s = f[5].state;
    expect(s.detected).toBe(true);
    expect(s.t).toBe(1004);
    expect(s.threads.map((x) => x.state)).toEqual(["WAITING", "WAITING"]);
    expect(s.changed).toEqual(["detected", "t"]);
    expect(stateLine(s)).toMatch(/; found 1 deadlock$/);
  });
});

describe("같은 순서 (CASE-115)", () => {
  const f = deadlockFrames("ordered", "ko");

  it("프레임 11개, 끝에 둘 다 TERMINATED 이고 잠금은 빔", () => {
    expect(f).toHaveLength(11);
    const last = f[10].state;
    expect(last.threads.map((x) => x.state)).toEqual(["TERMINATED", "TERMINATED"]);
    expect(last.locks.every((l) => l.owner === null && l.waiters.length === 0)).toBe(true);
  });

  it("T2 는 아무것도 쥐지 않은 채 A 를 기다리고, 어느 단계에도 고리가 없다", () => {
    const s = f[2].state;
    expect(th(s, "T2")).toMatchObject({ state: "WAITING", waitsFor: "A", holds: [] });
    expect(s.edges).toEqual([{ from: "T2", to: "T1", lock: "A", timed: false }]);
    for (const x of f) expect(x.state.cycle).toBeNull();
  });

  it("6 단계 T1 이 A 를 놓으면 기다리던 T2 가 A 를 넘겨받는다", () => {
    const s = f[6].state;
    expect(th(s, "T1").state).toBe("TERMINATED");
    expect(lock(s, "A").owner).toBe("T2");
    expect(th(s, "T2")).toMatchObject({ state: "RUNNABLE", holds: ["A"], waitsFor: null, next: 2 });
    expect(s.edges).toEqual([]);
  });

  it("두 스레드가 같은 시각에 두 잠금을 함께 쥐는 일은 없다", () => {
    for (const x of f) {
      const both = x.state.threads.filter((t) => t.holds.length === 2);
      expect(both.length).toBeLessThanOrEqual(1);
    }
  });
});

describe("tryLock 물러서기 (CASE-116)", () => {
  const f = deadlockFrames("trylock", "ko");

  it("프레임 17개", () => {
    expect(f).toHaveLength(17);
  });

  it("4 단계 시간 제한 있는 고리, T2 는 54ms 까지 TIMED_WAITING", () => {
    const s = f[4].state;
    expect(th(s, "T2")).toMatchObject({
      state: "TIMED_WAITING",
      waitsFor: "A",
      until: 54,
      holds: ["B"],
    });
    expect(s.edges).toEqual([
      { from: "T1", to: "T2", lock: "B", timed: false },
      { from: "T2", to: "T1", lock: "A", timed: true },
    ]);
    expect(s.cycle).toEqual(["T1", "T2"]);
    expect(stateLine(s)).toContain("edges T1>T2,T2>T1~");
  });

  it("5 단계 54ms 에 tryLock 이 false, B 는 아직 T2 것", () => {
    const s = f[5].state;
    expect(s.t).toBe(54);
    expect(s.timedOut).toBe(true);
    expect(th(s, "T2")).toMatchObject({ state: "RUNNABLE", holds: ["B"], waitsFor: null, next: 4 });
    expect(lock(s, "A").waiters).toEqual([]);
    expect(s.cycle).toBeNull();
    expect(stateLine(s)).toMatch(/; tryLock false$/);
  });

  it("6 단계 T2 가 B 를 놓으면 T1 이 B 를 얻는다", () => {
    const s = f[6].state;
    expect(th(s, "T1")).toMatchObject({ state: "RUNNABLE", holds: ["A", "B"], next: 3 });
    expect(th(s, "T2").holds).toEqual([]);
  });

  it("7 단계 30ms 쉼, 11 단계 86ms 에 깨어남, 둘째 시도에 성공", () => {
    expect(th(f[7].state, "T2")).toMatchObject({ state: "TIMED_WAITING", until: 86 });
    expect(f[11].state.t).toBe(86);
    expect(th(f[11].state, "T2")).toMatchObject({ state: "RUNNABLE", next: 2 });
    expect(th(f[13].state, "T2")).toMatchObject({ holds: ["B", "A"], attempts: 2, next: 7 });
    expect(th(f[16].state, "T2").state).toBe("TERMINATED");
    expect(f.filter((x) => x.state.timedOut)).toHaveLength(1);
  });
});

describe("고리 찾기", () => {
  it("화살표를 따라 출발점으로 돌아올 때만 고리", () => {
    const e = (from: ThreadName, to: ThreadName): WaitEdge => ({
      from,
      to,
      lock: "A",
      timed: false,
    });
    expect(findCycle([])).toBeNull();
    expect(findCycle([e("T2", "T1")])).toBeNull();
    expect(findCycle([e("T1", "T2"), e("T2", "T1")])).toEqual(["T1", "T2"]);
  });
});

describe("문구", () => {
  const banned =
    /[\u2014\u2013\u2190-\u21ff\u27f5-\u27ff\u2460-\u24ff\u2776-\u2793\u{1f300}-\u{1faff}\u2600-\u27bf]/u;

  it.each(["ko", "en"] as const)(
    "모든 단계에 설명이 있고 금지 글자, 굵게가 없다 (%s)",
    (locale) => {
      for (const sc of SCENARIOS)
        for (const x of deadlockFrames(sc, locale)) {
          expect(x.caption.length).toBeGreaterThan(10);
          expect(x.caption).not.toMatch(banned);
          expect(x.caption).not.toMatch(/\*\*/);
        }
      for (const sc of SCENARIOS) {
        expect(SCENARIO_LABELS[locale][sc]).not.toMatch(banned);
        for (const t of ["T1", "T2"] as const)
          for (const l of CODE[sc][t]) expect(l).not.toMatch(banned);
      }
    },
  );

  it("한국어: 닫는 괄호 바로 뒤에 조사가 붙지 않고, 설명은 170자 이하, 존댓말로 끝난다", () => {
    for (const sc of SCENARIOS)
      for (const x of deadlockFrames(sc, "ko")) {
        expect(x.caption).not.toMatch(/\) ?(을|를|이|가|은|는|와|과|로|으로|에|의)[ .,]/);
        expect(x.caption.length).toBeLessThanOrEqual(170);
        expect(x.caption).toMatch(/니다\.$/);
      }
  });

  it("요약 글자는 두 언어가 같다", () => {
    for (const sc of SCENARIOS) {
      const ko = deadlockFrames(sc, "ko").map((x) => stateLine(x.state));
      const en = deadlockFrames(sc, "en").map((x) => stateLine(x.state));
      expect(en).toEqual(ko);
    }
  });
});
