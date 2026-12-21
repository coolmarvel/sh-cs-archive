// 리눅스 공정 스케줄러 모형 (OS-018). 무게 표, vruntime 의 늘어남, 몫, 두 고르는 규칙의 같음.
import { describe, expect, it } from "vitest";
import { TURN, WEIGHTS, run, weightOf, type Task } from "./model";

const pair = (nice: number): Task[] => [
  { name: "A", nice: 0 },
  { name: "B", nice },
];
const shareOfA = (tasks: Task[], turns: number) => {
  const end = run(tasks, turns).at(-1)!;
  return end.cpu[0] / (end.cpu[0] + end.cpu[1]);
};

describe("무게와 vruntime", () => {
  it("core.c 의 표: 40 칸, nice 0 은 1024, -20 은 88761, 19 는 15, 이웃 칸은 약 1.25 배 (작은 수는 반올림 탓에 18 / 15 = 1.2 까지)", () => {
    expect(WEIGHTS).toHaveLength(40);
    expect([weightOf(-20), weightOf(0), weightOf(1), weightOf(5), weightOf(19)]).toEqual([
      88761, 1024, 820, 335, 15,
    ]);
    for (let i = 1; i < 40; i++) {
      const r = WEIGHTS[i - 1] / WEIGHTS[i];
      expect(r).toBeGreaterThanOrEqual(1.2);
      expect(r).toBeLessThan(1.28);
    }
    expect(weightOf(18) / weightOf(19)).toBe(1.2);
  });
  it("3 ms 돌면 vruntime 은 3 * 1024 / 무게 만큼: nice 0 은 3, nice 5 는 약 9.17", () => {
    const [first, second] = run(pair(5), 2);
    expect(first.vruntime[0]).toBe(TURN);
    expect(second.vruntime[1]).toBeCloseTo((3 * 1024) / 335, 10);
  });
  it("길게 돌리면 몫이 무게 비율에 다가간다: nice 1 은 55 대 45, nice 5 는 75 대 25, nice 19 는 98.6 대 1.4", () => {
    expect(shareOfA(pair(1), 400)).toBeCloseTo(1024 / (1024 + 820), 2);
    expect(shareOfA(pair(5), 400)).toBeCloseTo(1024 / (1024 + 335), 2);
    expect(shareOfA(pair(19), 2000)).toBeCloseTo(1024 / (1024 + 15), 2);
  });
  it("nice 차이가 같으면 몫도 거의 같다 (곱셈 꼴): 0 대 1, 10 대 11, -5 대 -4 가 모두 55 ~ 56%", () => {
    const split = (a: number, b: number) => weightOf(a) / (weightOf(a) + weightOf(b));
    expect(split(10, 11)).toBeCloseTo(split(-5, -4), 2);
    for (const [a, b] of [
      [0, 1],
      [10, 11],
      [-5, -4],
    ]) {
      expect(split(a, b)).toBeGreaterThan(0.55);
      expect(split(a, b)).toBeLessThan(0.56);
    }
  });
});

describe("고르는 규칙", () => {
  it("이 장면의 세 작업 묶음에서 CFS(vruntime 최소) 와 EEVDF(eligible 가운데 가상 마감 최소) 가 같은 순서로 고른다", () => {
    const sets: Task[][] = [
      pair(0),
      pair(5),
      pair(1),
      [
        { name: "X1", nice: 0, group: "X" },
        { name: "Y1", nice: 0, group: "Y" },
        { name: "Y2", nice: 0, group: "Y" },
        { name: "Y3", nice: 0, group: "Y" },
        { name: "Y4", nice: 0, group: "Y" },
      ],
    ];
    for (const tasks of sets)
      expect(run(tasks, 40, "eevdf").map((t) => t.ran)).toEqual(
        run(tasks, 40, "cfs").map((t) => t.ran),
      );
  });
  it("그룹 둘(무게 같음): 일 하나인 그룹과 일 넷인 그룹이 반씩 나눈다", () => {
    const tasks: Task[] = [
      { name: "X1", nice: 0, group: "X" },
      ...[1, 2, 3, 4].map((k) => ({ name: `Y${k}`, nice: 0, group: "Y" })),
    ];
    const end = run(tasks, 80).at(-1)!;
    expect(end.cpu).toEqual([120, 30, 30, 30, 30]);
    expect(end.groupVruntime).toEqual({ X: 120, Y: 120 });
  });
});
