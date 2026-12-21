// CPU 스케줄링 엔진의 값과 불변식 (OS-018, CASE-240, CASE-269, CASE-270). 묶음의 모든 간트 장면이 이 엔진을 쓴다.
import { describe, expect, it } from "vitest";
import {
  FOUR,
  averages,
  eventful,
  fmt,
  hasFinal,
  josa,
  picture,
  ro,
  simulate,
  type Job,
  type Moment,
  type Policy,
  type RunOptions,
} from "./model";

const run = (p: Policy, jobs: readonly Job[] = FOUR, opts: RunOptions = {}) =>
  simulate(p, jobs, opts);
const end = (p: Policy, jobs: readonly Job[] = FOUR, opts: RunOptions = {}) =>
  run(p, jobs, opts).at(-1)!;
/** 간트 차트를 "A0-6 B6-9" 꼴로 */
const chart = (m: Moment, jobs: readonly Job[] = FOUR) =>
  m.gantt.map((g) => `${g.job === null ? "-" : jobs[g.job].name}${g.start}-${g.end}`).join(" ");
const J = (list: [string, number, number][]): Job[] =>
  list.map(([name, arrival, burst]) => ({ name, arrival, bursts: [burst] }));
const avg = (p: Policy, jobs: readonly Job[] = FOUR, opts: RunOptions = {}) =>
  averages(jobs, end(p, jobs, opts));

/** 재현 가능한 의사 난수 (xorshift32) */
function rng(seed: number) {
  let x = seed >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    return x / 0x100000000;
  };
}

describe("예제 넷의 네 정책", () => {
  it("FCFS: A0-6 B6-9 C9-10 D10-12, 대기 0 5 7 7, 평균 4.75 / 7.75 / 4.75", () => {
    const m = end("fcfs");
    expect(chart(m)).toBe("A0-6 B6-9 C9-10 D10-12");
    expect(m.waited).toEqual([0, 5, 7, 7]);
    expect(averages(FOUR, m)).toEqual({ waiting: 4.75, turnaround: 7.75, response: 4.75 });
    expect(m.preemptions).toBe(0);
  });
  it("SJF: A0-6 C6-7 D7-9 B9-12, 평균 대기 4", () => {
    const m = end("sjf");
    expect(chart(m)).toBe("A0-6 C6-7 D7-9 B9-12");
    expect(m.waited).toEqual([0, 8, 4, 4]);
    expect(averages(FOUR, m).waiting).toBe(4);
  });
  it("SRTF: A0-1 B1-2 C2-3 B3-5 D5-7 A7-12, 2.25 / 5.25 / 0.5, 선점 둘", () => {
    const m = end("srtf");
    expect(chart(m)).toBe("A0-1 B1-2 C2-3 B3-5 D5-7 A7-12");
    expect(m.waited).toEqual([6, 1, 0, 2]);
    expect(averages(FOUR, m)).toEqual({ waiting: 2.25, turnaround: 5.25, response: 0.5 });
    expect(m.preemptions).toBe(2);
  });
  it("RR 퀀텀 2: A0-2 B2-4 C4-5 A5-7 D7-9 B9-10 A10-12, 4.5 / 7.5 / 1.75, 선점 셋", () => {
    const m = end("rr", FOUR, { quantum: 2 });
    expect(chart(m)).toBe("A0-2 B2-4 C4-5 A5-7 D7-9 B9-10 A10-12");
    expect(m.waited).toEqual([6, 6, 2, 4]);
    expect(averages(FOUR, m)).toEqual({ waiting: 4.5, turnaround: 7.5, response: 1.75 });
    expect(m.preemptions).toBe(3);
  });
  it("RR 퀀텀 1, 2, 3, 4, 6: 평균 대기 3.75, 4.5, 4, 4.75, 4.75, 선점 6, 3, 1, 1, 0", () => {
    const rows = [1, 2, 3, 4, 6].map((q) => {
      const m = end("rr", FOUR, { quantum: q });
      return [averages(FOUR, m).waiting, m.preemptions, m.gantt.length];
    });
    expect(rows).toEqual([
      [3.75, 6, 10],
      [4.5, 3, 7],
      [4, 1, 5],
      [4.75, 1, 5],
      [4.75, 0, 4],
    ]);
  });
  it("RR 은 같은 시각에 온 작업을 퀀텀을 다 쓴 작업보다 앞에 세운다 (시각 2 의 C 와 A)", () => {
    const at2 = run("rr", FOUR, { quantum: 2 }).find((m) => m.t === 2)!;
    expect(at2.running).toBe(1);
    expect(at2.queue).toEqual([2, 0]);
  });
});

// CASE-269
describe("바깥 출처의 예와 맞춰 보기", () => {
  it("OSTEP 7장: 100, 10, 10 의 FIFO 반환 110, SJF 50, 늦게 온 B, C 의 SJF 103.33, STCF 50", () => {
    const abc = J([
      ["A", 0, 100],
      ["B", 0, 10],
      ["C", 0, 10],
    ]);
    expect(avg("fcfs", abc).turnaround).toBe(110);
    expect(avg("sjf", abc).turnaround).toBe(50);
    const late = J([
      ["A", 0, 100],
      ["B", 10, 10],
      ["C", 10, 10],
    ]);
    expect(avg("sjf", late).turnaround).toBeCloseTo(103.33, 2);
    expect(avg("srtf", late).turnaround).toBe(50);
  });
  it("OSTEP 7장: 5초짜리 셋, RR 1초의 평균 응답 1, SJF 5", () => {
    const three = J([
      ["A", 0, 5],
      ["B", 0, 5],
      ["C", 0, 5],
    ]);
    expect(avg("rr", three, { quantum: 1 }).response).toBe(1);
    expect(avg("sjf", three).response).toBe(5);
  });
  it("UIC: 24, 3, 3 의 FCFS 평균 대기 17 과 3, SRTF 6.5, SJF 7.75, FCFS 8.75, 10ms 셋의 반환 29 와 20", () => {
    expect(
      avg(
        "fcfs",
        J([
          ["P1", 0, 24],
          ["P2", 0, 3],
          ["P3", 0, 3],
        ]),
      ).waiting,
    ).toBe(17);
    expect(
      avg(
        "fcfs",
        J([
          ["P2", 0, 3],
          ["P3", 0, 3],
          ["P1", 0, 24],
        ]),
      ).waiting,
    ).toBe(3);
    const uic = J([
      ["P1", 0, 8],
      ["P2", 1, 4],
      ["P3", 2, 9],
      ["P4", 3, 5],
    ]);
    expect(avg("srtf", uic).waiting).toBe(6.5);
    expect(avg("sjf", uic).waiting).toBe(7.75);
    expect(avg("fcfs", uic).waiting).toBe(8.75);
    const tens = J([
      ["A", 0, 10],
      ["B", 0, 10],
      ["C", 0, 10],
    ]);
    expect(avg("rr", tens, { quantum: 1 }).turnaround).toBe(29);
    expect(avg("rr", tens, { quantum: 10 }).turnaround).toBe(20);
  });
});

describe("입출력, 우선순위, 에이징", () => {
  it("입출력: A(2, 3, 2) 와 B(6) 의 FCFS 는 A0-2 B2-8 A8-10, SRTF 는 A0-2 B2-5 A5-7 B7-10", () => {
    const pair: Job[] = [
      { name: "A", arrival: 0, bursts: [2, 3, 2] },
      { name: "B", arrival: 0, bursts: [6] },
    ];
    expect(chart(end("fcfs", pair), pair)).toBe("A0-2 B2-8 A8-10");
    expect(chart(end("srtf", pair), pair)).toBe("A0-2 B2-5 A5-7 B7-10");
    // 입출력 중에는 준비 큐에 없으니 대기로 세지 않는다
    expect(end("fcfs", pair).waited).toEqual([3, 2]);
  });
  it("선점 우선순위: 작은 수가 높고, 더 높은 작업이 오면 밀어낸다", () => {
    const jobs: Job[] = [
      { name: "A", arrival: 0, bursts: [4], priority: 3 },
      { name: "B", arrival: 1, bursts: [2], priority: 1 },
    ];
    expect(chart(end("priority", jobs, { preempt: true }), jobs)).toBe("A0-1 B1-3 A3-6");
    expect(chart(end("priority", jobs), jobs)).toBe("A0-4 B4-6");
  });
  it("에이징: 준비 큐에서 정해진 시간을 기다릴 때마다 우선순위 수가 1 줄고 0 아래로는 가지 않는다", () => {
    const jobs: Job[] = [
      { name: "A", arrival: 0, bursts: [9], priority: 0 },
      { name: "B", arrival: 0, bursts: [1], priority: 2 },
    ];
    const ms = run("priority", jobs, { preempt: true, agingEvery: 2 });
    expect(ms.find((m) => m.t === 2)!.prio).toEqual([0, 1]);
    expect(ms.find((m) => m.t === 4)!.prio).toEqual([0, 0]);
    expect(ms.at(-1)!.prio[1]).toBe(0);
  });
  it("도착 사이에 빈틈이 있으면 CPU 가 노는 토막이 생긴다", () => {
    const gap = J([
      ["A", 0, 1],
      ["B", 3, 1],
    ]);
    expect(chart(end("fcfs", gap), gap)).toBe("A0-1 -1-3 B3-4");
  });
});

// CASE-270
describe("무작위 300벌의 불변식", () => {
  const next = rng(20261221);
  const sets = Array.from({ length: 300 }, () =>
    J(
      Array.from({ length: 2 + Math.floor(next() * 3) }, (_, i): [string, number, number] => [
        String.fromCharCode(65 + i),
        Math.floor(next() * 8),
        1 + Math.floor(next() * 6),
      ]),
    ),
  );
  it("SRTF 의 평균 대기는 FCFS, SJF, RR(퀀텀 1, 2, 3) 보다 길지 않다", () => {
    for (const jobs of sets) {
      const srtf = avg("srtf", jobs).waiting;
      expect(srtf).toBeLessThanOrEqual(avg("fcfs", jobs).waiting + 1e-9);
      expect(srtf).toBeLessThanOrEqual(avg("sjf", jobs).waiting + 1e-9);
      for (const q of [1, 2, 3])
        expect(srtf).toBeLessThanOrEqual(avg("rr", jobs, { quantum: q }).waiting + 1e-9);
    }
  });
  it("대기 = 반환 - 버스트, 응답 <= 대기, 토막 합 = 끝 시각, 이웃한 토막은 다른 작업, 비선점은 선점 0", () => {
    for (const jobs of sets)
      for (const p of ["fcfs", "sjf", "srtf", "rr", "priority"] as const) {
        const m = end(p, jobs);
        jobs.forEach((j, i) => {
          expect(m.waited[i]).toBe(m.finish[i]! - j.arrival - j.bursts[0]);
          expect(m.firstRun[i]! - j.arrival).toBeLessThanOrEqual(m.waited[i]);
        });
        expect(m.gantt.reduce((a, g) => a + g.end - g.start, 0)).toBe(m.t);
        for (let k = 1; k < m.gantt.length; k++)
          expect(m.gantt[k].job).not.toBe(m.gantt[k - 1].job);
        if (p === "fcfs" || p === "sjf" || p === "priority") expect(m.preemptions).toBe(0);
      }
  });
  it("사건이 있는 시각만 남겨도 첫 시각과 끝 시각은 남는다", () => {
    for (const jobs of sets.slice(0, 30)) {
      const ms = run("rr", jobs);
      const ev = eventful(ms);
      expect(ev[0].t).toBe(0);
      expect(ev.at(-1)!.t).toBe(ms.at(-1)!.t);
    }
  });
});

describe("그림과 숫자 조사", () => {
  it("picture: 와 있는 작업, 끝난 차례, 입출력 여부", () => {
    const ms = run("fcfs");
    const p = picture(
      FOUR,
      ms.find((m) => m.t === 9)!,
      12,
    );
    expect(p.present).toEqual([0, 1, 2, 3]);
    expect(p.done).toEqual([0, 1]);
    expect(p.withIo).toBe(false);
    expect(p.avg).toBeNull();
    expect(picture(FOUR, ms.at(-1)!, 12, true).avg).toEqual({
      waiting: 4.75,
      turnaround: 7.75,
      response: 4.75,
    });
  });
  it("fmt 와 받침: 4.75, 2.5, 4 / 영, 일, 삼, 육, 칠, 팔, 십 에 받침", () => {
    expect([4.75, 2.5, 4, 103.333].map(fmt)).toEqual(["4.75", "2.5", "4", "103.33"]);
    expect([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map(hasFinal)).toEqual([
      true,
      true,
      false,
      true,
      false,
      false,
      true,
      true,
      true,
      false,
      true,
      false,
    ]);
    expect(josa(7, "을", "를")).toBe("7 을");
    expect(josa(2, "을", "를")).toBe("2 를");
    expect(josa(4.75, "이", "가")).toBe("4.75 가");
    expect([1, 3, 8, 6, 2.5, 0.1, 10].map(ro)).toEqual([
      "1 로",
      "3 으로",
      "8 로",
      "6 으로",
      "2.5 로",
      "0.1 로",
      "10 으로",
    ]);
  });
});
