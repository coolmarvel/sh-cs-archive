// 윈도우 스레드 스케줄링 모형 (OS-018). MS Learn 의 규칙: 높은 줄 먼저, 같은 줄은 번갈아, 부스트는 0 ~ 15 만, 퀀텀마다 1 씩
// 내려 기본까지, AutoBoost 는 잠금 주인을 기다리는 쪽 우선순위까지 올린다.
import { describe, expect, it } from "vitest";
import { simulate, type Op, type WinThread } from "./model";

const runs = (k: number): Op[] => Array(k).fill("run");
const line = (threads: readonly WinThread[], boost: number, autoBoost: boolean, horizon = 8) =>
  simulate(threads, { boost, autoBoost }, horizon)
    .at(-1)!
    .gantt.map((g) => (g === null ? "-" : threads[g].name))
    .join(" ");

describe("윈도우 스케줄링", () => {
  it("같은 우선순위는 퀀텀마다 번갈아, 더 높은 스레드가 준비되면 바로 돈다", () => {
    const threads: WinThread[] = [
      { name: "A", base: 8, arrival: 0, ops: runs(20) },
      { name: "B", base: 8, arrival: 0, ops: runs(20) },
      { name: "R", base: 24, arrival: 3, ops: runs(2) },
    ];
    expect(line(threads, 2, false)).toBe("A B A R R B A B");
  });
  it("부스트: 깨어난 U 는 8 에서 10 으로, 퀀텀마다 9, 8 로 내려 기본 아래로는 안 간다", () => {
    const threads: WinThread[] = [
      { name: "W", base: 8, arrival: 0, ops: runs(20) },
      { name: "U", base: 8, arrival: 0, ops: ["wait", ...runs(3), "wait"], wakes: [2] },
    ];
    const ms = simulate(threads, { boost: 2, autoBoost: false }, 8);
    expect(ms.map((m) => m.prio[1])).toEqual([8, 8, 10, 9, 8, 8, 8, 8, 8]);
    expect(
      ms
        .at(-1)!
        .gantt.map((g) => threads[g!].name)
        .join(" "),
    ).toBe("W W U U W U W W");
  });
  it("부스트는 15 를 넘지 않고, 기본 16 ~ 31 인 스레드는 받지 않는다", () => {
    const threads: WinThread[] = [
      { name: "H", base: 14, arrival: 0, ops: ["wait", ...runs(2)], wakes: [1] },
      { name: "Q", base: 20, arrival: 0, ops: ["wait", ...runs(2)], wakes: [1] },
    ];
    const at1 = simulate(threads, { boost: 4, autoBoost: false }, 3)[1];
    expect(at1.prio).toEqual([15, 20]);
    expect(at1.boosted).toEqual([0]);
  });
  it("AutoBoost: T3 이 막히면 T1 이 12 로 올라 T2 보다 먼저 돌고, 놓으면 4 로 돌아간다", () => {
    const threads: WinThread[] = [
      { name: "T1", base: 4, arrival: 0, ops: ["lock", "run", "run", "unlock", "run"] },
      { name: "T2", base: 8, arrival: 1, ops: runs(2) },
      { name: "T3", base: 12, arrival: 2, ops: ["lock", "run", "run", "unlock"] },
    ];
    const ms = simulate(threads, { boost: 0, autoBoost: true }, 7);
    expect(ms[2].prio).toEqual([12, 8, 12]);
    expect(ms[3].prio).toEqual([4, 8, 12]);
    expect(
      ms
        .at(-1)!
        .gantt.map((g) => threads[g!].name)
        .join(" "),
    ).toBe("T1 T2 T1 T3 T3 T2 T1");
  });
  it("AutoBoost 가 없으면 T2 가 계속 돌아 T3 이 늦게 돈다 (우선순위 역전)", () => {
    const threads: WinThread[] = [
      { name: "T1", base: 4, arrival: 0, ops: ["lock", "run", "run", "unlock", "run"] },
      { name: "T2", base: 8, arrival: 1, ops: runs(4) },
      { name: "T3", base: 12, arrival: 2, ops: ["lock", "run", "run", "unlock"] },
    ];
    expect(line(threads, 0, false)).toBe("T1 T2 T2 T2 T2 T1 T3 T3");
    expect(line(threads, 0, true)).toBe("T1 T2 T1 T3 T3 T2 T2 T2");
  });
});
