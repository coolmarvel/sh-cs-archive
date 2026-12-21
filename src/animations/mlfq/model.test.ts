// MLFQ 엔진 (OS-018). OSTEP 8장의 예와 규칙 1 ~ 5, 그리고 무작위 작업에서 늘 지켜야 할 것.
import { describe, expect, it } from "vitest";
import { simulate, type MJob, type MlfqRules } from "./model";

const last = (jobs: readonly MJob[], rules: MlfqRules) => simulate(jobs, rules, 400).at(-1)!;
/** 단위마다 "작업 이름 + 층" (층 0 이 맨 위) */
const trace = (jobs: readonly MJob[], rules: MlfqRules) =>
  last(jobs, rules).gantt.map((g) => (g.job === null ? "-" : `${jobs[g.job].name}${g.level}`));
/** 같은 값이 이어지는 구간으로 묶기: "A0x10" 은 A 가 층 0 에서 10 단위 */
const runs = (xs: string[]) =>
  xs.reduce<string[]>((acc, x, i) => {
    if (i > 0 && xs[i - 1] === x) {
      const [k, n] = acc[acc.length - 1].split("x");
      acc[acc.length - 1] = `${k}x${Number(n) + 1}`;
    } else acc.push(`${x}x1`);
    return acc;
  }, []);

describe("MLFQ 엔진, OSTEP 8장의 예", () => {
  it("예 1: 긴 일 하나는 퀀텀 10 마다 한 층씩 내려가 맨 아래에 머문다", () => {
    const jobs = [{ name: "A", arrival: 0, bursts: [50] }];
    expect(runs(trace(jobs, { slices: [10, 10, 10], accounting: true }))).toEqual([
      "A0x10",
      "A1x10",
      "A2x30",
    ]);
  });
  it("예 2: 맨 아래의 A 가 돌 때 100 에 온 짧은 B(20) 는 맨 아래에 닿기 전에 두 퀀텀으로 끝난다", () => {
    const jobs = [
      { name: "A", arrival: 0, bursts: [200] },
      { name: "B", arrival: 100, bursts: [20] },
    ];
    const m = last(jobs, { slices: [10, 10, 10], accounting: true });
    expect(m.finish[1]).toBe(120);
    expect(runs(m.gantt.slice(100, 120).map((g) => `${jobs[g.job!].name}${g.level}`))).toEqual([
      "B0x10",
      "B1x10",
    ]);
  });
  it("예 3: 1 쓰고 입출력을 하는 B 는 옛 규칙 4b 에서 맨 위에 머문다", () => {
    const jobs = [
      { name: "A", arrival: 0, bursts: [30] },
      { name: "B", arrival: 20, bursts: [1, 1, 1, 1], io: 2 },
    ];
    const ms = simulate(jobs, { slices: [10, 10, 10], accounting: false });
    const levelsOfB = new Set(
      ms
        .at(-1)!
        .gantt.filter((g) => g.job === 1)
        .map((g) => g.level),
    );
    expect([...levelsOfB]).toEqual([0]);
  });
  it("그림 8.6: 퀀텀 10, 20, 40 이면 두 긴 일이 맨 위 20, 가운데 40 을 쓰고 맨 아래에서 40 씩 번갈아 돈다", () => {
    const jobs = [
      { name: "A", arrival: 0, bursts: [100] },
      { name: "B", arrival: 0, bursts: [100] },
    ];
    expect(runs(trace(jobs, { slices: [10, 20, 40], accounting: true }))).toEqual([
      "A0x10",
      "B0x10",
      "A1x20",
      "B1x20",
      "A2x40",
      "B2x40",
      "A2x30",
      "B2x30",
    ]);
  });
});

describe("MLFQ 엔진, 규칙", () => {
  const A = { name: "A", arrival: 0, bursts: [12] };
  const G = { name: "G", arrival: 3, bursts: [2, 2, 2, 2], io: 1 };
  it("옛 규칙 4b: 퀀텀 전에 입출력을 하면 쓴 시간이 0 이 되어 G 는 맨 위에서만 돈다", () => {
    const m = last([A, G], { slices: [3, 3, 6], accounting: false });
    expect(new Set(m.gantt.filter((g) => g.job === 1).map((g) => g.level))).toEqual(new Set([0]));
    expect(m.finish).toEqual([20, 14]);
  });
  it("규칙 4: 입출력을 해도 쓴 시간이 쌓여 G 는 7 에 가운데로, 13 에 맨 아래로 내려간다", () => {
    const ms = simulate([A, G], { slices: [3, 3, 6], accounting: true });
    expect(ms.filter((m) => m.demoted.includes(1)).map((m) => m.t)).toEqual([7, 13]);
    expect(ms.at(-1)!.finish).toEqual([18, 20]);
  });
  it("규칙 1: 위층에 일이 오면 아래층의 도는 일을 밀어내고, 같은 층이면 밀어내지 않는다", () => {
    const ms = simulate([A, G], { slices: [3, 3, 6], accounting: true });
    expect(ms.find((m) => m.t === 11)!.preempted).toBe(0);
    const t14 = ms.find((m) => m.t === 14)!;
    expect(t14.preempted).toBeNull();
    expect(t14.queues[2]).toEqual([1]);
  });
  it("규칙 5: 끌어올리기가 없으면 대화형 둘에 막혀 굶는 A 가, 8 마다 끌어올리면 그 사이에 돈다", () => {
    const jobs = [
      { name: "A", arrival: 0, bursts: [12] },
      { name: "B", arrival: 3, bursts: [1, 1, 1, 1, 1, 1], io: 1 },
      { name: "C", arrival: 4, bursts: [1, 1, 1, 1, 1, 1], io: 1 },
    ];
    const cpuOfA = (rules: MlfqRules) =>
      last(jobs, rules)
        .gantt.slice(3, 14)
        .filter((g) => g.job === 0).length;
    expect(cpuOfA({ slices: [3, 3, 6], accounting: false })).toBe(0);
    expect(cpuOfA({ slices: [3, 3, 6], accounting: false, boostEvery: 8 })).toBeGreaterThan(0);
    // 레슨의 숫자: 끌어올리기가 없으면 A 는 3 ~ 14 의 12 칸을 놓치고, 8 마다 끌어올리면 9 와 17 부터 3 칸씩 돈다
    const names = (rules: MlfqRules) =>
      last(jobs, rules)
        .gantt.map((g) => (g.job === null ? "-" : jobs[g.job].name))
        .join("");
    expect(names({ slices: [3, 3, 6], accounting: false })).toBe("AAABCBCBCBCBCBCAAAAAAAAA");
    expect(names({ slices: [3, 3, 6], accounting: false, boostEvery: 8 })).toBe(
      "AAABCBCBCAAABCBCBAAACAAA",
    );
    const boosted = simulate(jobs, { slices: [3, 3, 6], accounting: false, boostEvery: 8 }).find(
      (m) => m.t === 8,
    )!;
    expect(boosted.boosted).toBe(true);
    expect(boosted.level.every((l, i) => boosted.finish[i] !== null || l === 0)).toBe(true);
    expect(boosted.used).toEqual([0, 0, 0]);
  });
});

describe("MLFQ 엔진, 무작위 작업에서 늘 지키는 것", () => {
  // 같은 씨앗이면 같은 수열 (자바의 new Random(seed) 처럼)
  let seed = 20261221;
  const rand = (n: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed % n;
  };
  it("300 벌: CPU 합은 버스트 합, 쓴 시간은 퀀텀 이하, 끌어올리기가 없으면 층은 내려가기만", () => {
    for (let k = 0; k < 300; k++) {
      const jobs: MJob[] = Array.from({ length: 2 + rand(3) }, (_, i) => ({
        name: String.fromCharCode(65 + i),
        arrival: rand(6),
        bursts: Array.from({ length: 1 + rand(3) }, () => 1 + rand(5)),
        io: 1 + rand(3),
      }));
      const rules: MlfqRules = {
        slices: [1 + rand(3), 2 + rand(3), 4 + rand(4)],
        accounting: rand(2) === 0,
      };
      const ms = simulate(jobs, rules, 400);
      const end = ms.at(-1)!;
      expect(end.done).toHaveLength(jobs.length);
      jobs.forEach((j, i) => expect(end.cpu[i]).toBe(j.bursts.reduce((a, b) => a + b, 0)));
      for (const m of ms)
        m.used.forEach(
          (u, i) => m.level[i] >= 0 && expect(u).toBeLessThanOrEqual(rules.slices[m.level[i]]),
        );
      jobs.forEach((_, i) => {
        const lv = end.gantt.filter((g) => g.job === i).map((g) => g.level);
        expect(lv).toEqual([...lv].sort((a, b) => a - b));
      });
    }
  });
});
