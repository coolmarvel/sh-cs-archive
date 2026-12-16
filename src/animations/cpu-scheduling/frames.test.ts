import { describe, expect, it } from "vitest";
import {
  PROCS,
  QUANTUM,
  SCENARIOS,
  SCENARIO_LABELS,
  fmt,
  josa,
  ro,
  schedFrames,
  simulate,
  stateLine,
  type Policy,
  type Proc,
  type SchedState,
} from "./frames";

const last = (p: Policy, procs: readonly Proc[] = PROCS, q = QUANTUM) =>
  simulate(p, procs, q).at(-1)!;
const waits = (s: SchedState) => s.rows.map((r) => r.waited);
/** 간트 차트를 "A0-6 B6-9" 꼴로 */
const chart = (s: SchedState) =>
  s.gantt
    .map((g) => `${g.proc === null ? "-" : s.procs[g.proc].name}${g.start}-${g.end}`)
    .join(" ");
const P = (list: [string, number, number][]): Proc[] =>
  list.map(([name, arrival, burst]) => ({ name, arrival, burst }));
const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 2);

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
function randomProcs(next: () => number, n: number): Proc[] {
  return Array.from({ length: n }, (_, i) => ({
    name: String.fromCharCode(65 + i),
    arrival: Math.floor(next() * 8),
    burst: 1 + Math.floor(next() * 6),
  }));
}

describe("FCFS (CASE-240)", () => {
  it("온 순서대로 끝까지: A0-6 B6-9 C9-10 D10-12, 14단계", () => {
    const s = last("fcfs");
    expect(chart(s)).toBe("A0-6 B6-9 C9-10 D10-12");
    expect(simulate("fcfs")).toHaveLength(14);
  });
  it("대기 0, 5, 7, 7, 평균 대기 4.75, 반환 7.75, 응답 4.75, 선점 0", () => {
    const s = last("fcfs");
    expect(waits(s)).toEqual([0, 5, 7, 7]);
    expect(s.avg).toEqual({ waiting: 4.75, turnaround: 7.75, response: 4.75 });
    expect(s.preemptions).toBe(0);
  });
  it("호위 효과: 버스트 1 인 C 가 A 뒤에서 7 을 기다린다고 끝 단계가 말한다", () => {
    const f = schedFrames("fcfs", "ko").at(-1)!;
    expect(f.caption).toContain("버스트 1 인 C 가 버스트 6 인 A 뒤에서 7 을 기다렸습니다.");
    expect(f.caption).toContain("(0 + 5 + 7 + 7) / 4 = 4.75");
  });
});

describe("SJF 비선점 (CASE-241)", () => {
  it("A 를 끝까지 돌린 뒤 C, D, B: A0-6 C6-7 D7-9 B9-12", () => {
    const s = last("sjf");
    expect(chart(s)).toBe("A0-6 C6-7 D7-9 B9-12");
    expect(waits(s)).toEqual([0, 8, 4, 4]);
    expect(s.avg).toEqual({ waiting: 4, turnaround: 7, response: 4 });
    expect(s.preemptions).toBe(0);
  });
  it("더 짧은 B, C, D 가 와도 A 를 밀어내지 않는다고 단계마다 말한다", () => {
    const fs = schedFrames("sjf", "ko");
    expect(fs[2].caption).toContain(
      "B 의 버스트 3 이 A 의 남은 시간 5 보다 짧지만, SJF 는 비선점이라 A 가 계속 실행합니다.",
    );
    expect(fs[3].caption).toContain("C 의 버스트 1 이 A 의 남은 시간 4 보다 짧지만");
    expect(fs[7].caption).toContain("버스트가 1 로 가장 짧은 C 를 실행합니다.");
  });
});

describe("SRTF (CASE-242)", () => {
  it("B 가 A 를, C 가 B 를 밀어낸다: A0-1 B1-2 C2-3 B3-5 D5-7 A7-12", () => {
    const s = last("srtf");
    expect(chart(s)).toBe("A0-1 B1-2 C2-3 B3-5 D5-7 A7-12");
    expect(waits(s)).toEqual([6, 1, 0, 2]);
    expect(s.avg).toEqual({ waiting: 2.25, turnaround: 5.25, response: 0.5 });
    expect(s.preemptions).toBe(2);
  });
  it("시각 1 과 2 의 선점, 시각 3 의 같은 값은 먼저 온 B", () => {
    const st = simulate("srtf");
    expect([st[2].preempted, st[3].preempted]).toEqual([0, 1]);
    expect(stateLine(st[2])).toBe(
      "srtf t1 run B; queue [A]; left A5 B2 C1 D2; wait A1 B0 C0 D0; preempt 1",
    );
    expect(st[4].running).toBe(1);
    const fs = schedFrames("srtf", "ko");
    expect(fs[2].caption).toContain(
      "B 의 남은 시간 3 이 A 의 남은 시간 5 보다 짧아, B 가 A 를 밀어내고 실행됩니다.",
    );
    expect(fs[4].caption).toContain(
      "남은 시간이 2 로 가장 짧은 B, D 가운데 먼저 온 B 를 실행합니다.",
    );
  });
  it("남은 시간이 같은 프로세스가 오면 실행 중인 쪽이 계속한다", () => {
    const procs = P([
      ["A", 0, 3],
      ["B", 1, 2],
    ]);
    const st = simulate("srtf", procs);
    expect(chart(st.at(-1)!)).toBe("A0-3 B3-5");
    expect(st[2].preempted).toBeNull();
    expect(st[2].running).toBe(0);
    expect(schedFrames("srtf", "ko", procs)[2].caption).toContain(
      "B 의 남은 시간 2 는 A 와 같아, 실행 중인 A 가 계속합니다.",
    );
  });
});

describe("RR 퀀텀 2 (CASE-243)", () => {
  it("A0-2 B2-4 C4-5 A5-7 D7-9 B9-10 A10-12, 대기 6, 6, 2, 4", () => {
    const s = last("rr");
    expect(chart(s)).toBe("A0-2 B2-4 C4-5 A5-7 D7-9 B9-10 A10-12");
    expect(waits(s)).toEqual([6, 6, 2, 4]);
    expect(s.avg).toEqual({ waiting: 4.5, turnaround: 7.5, response: 1.75 });
    expect(s.preemptions).toBe(3);
  });
  it("시각 2 에 새로 온 C 가 퀀텀을 다 쓴 A 보다 앞에 선다", () => {
    const st = simulate("rr");
    expect(st[3].queue.map((i) => PROCS[i].name)).toEqual(["C", "A"]);
    expect(st[3].preempted).toBe(0);
    expect(stateLine(st[3])).toBe(
      "rr t2 run B q1/2; queue [C A]; left A4 B2 C1 D2; wait A1 B1 C1 D0; preempt 1",
    );
  });
  it("기다리는 프로세스가 없으면 퀀텀을 새로 받아 계속한다 (선점 아님)", () => {
    const st = simulate("rr", P([["A", 0, 5]]), 2);
    expect(st.at(-1)!.preemptions).toBe(0);
    expect(st.filter((s) => s.renewed).map((s) => s.time)).toEqual([2, 4]);
    expect(st.map((s) => s.quantumUsed)).toEqual([0, 1, 2, 1, 2, 1, 0]);
  });
  it("퀀텀이 가장 긴 버스트 이상이면 FCFS 와 같다, 퀀텀별 평균 (레슨 표)", () => {
    expect(chart(last("rr", PROCS, 6))).toBe(chart(last("fcfs")));
    const row = (q: number) => {
      const s = last("rr", PROCS, q);
      return [
        s.avg!.waiting,
        s.avg!.turnaround,
        s.avg!.response,
        s.preemptions,
        s.gantt.length - 1,
      ];
    };
    expect(row(1)).toEqual([3.75, 6.75, 0.75, 6, 9]);
    expect(row(2)).toEqual([4.5, 7.5, 1.75, 3, 6]);
    expect(row(3)).toEqual([4, 7, 2.5, 1, 4]);
    expect(row(4)).toEqual([4.75, 7.75, 3.25, 1, 4]);
    expect(row(6)).toEqual([4.75, 7.75, 4.75, 0, 3]);
  });
});

describe("바깥 출처의 예와 맞춰 보기 (CASE-244)", () => {
  it("OSTEP 7장: FIFO 110, SJF 50, 늦게 온 B, C 의 SJF 103.33, STCF 50", () => {
    const abc = P([
      ["A", 0, 100],
      ["B", 0, 10],
      ["C", 0, 10],
    ]);
    expect(last("fcfs", abc).avg!.turnaround).toBe(110);
    expect(last("sjf", abc).avg!.turnaround).toBe(50);
    const late = P([
      ["A", 0, 100],
      ["B", 10, 10],
      ["C", 10, 10],
    ]);
    close(last("sjf", late).avg!.turnaround, 103.33);
    expect(last("srtf", late).avg!.turnaround).toBe(50);
  });
  it("OSTEP 7장: 5초짜리 셋, RR 1초의 평균 응답 1, SJF 5", () => {
    const three = P([
      ["A", 0, 5],
      ["B", 0, 5],
      ["C", 0, 5],
    ]);
    expect(last("rr", three, 1).avg!.response).toBe(1);
    expect(last("sjf", three).avg!.response).toBe(5);
  });
  it("UIC 강의 노트: SRTF 6.5, SJF 7.75, FCFS 8.75, RR 퀀텀 4 의 5.66, 10ms 셋의 반환 29 와 20", () => {
    const uic = P([
      ["P1", 0, 8],
      ["P2", 1, 4],
      ["P3", 2, 9],
      ["P4", 3, 5],
    ]);
    expect(last("srtf", uic).avg!.waiting).toBe(6.5);
    expect(last("sjf", uic).avg!.waiting).toBe(7.75);
    expect(last("fcfs", uic).avg!.waiting).toBe(8.75);
    const rr = P([
      ["P1", 0, 24],
      ["P2", 0, 3],
      ["P3", 0, 3],
    ]);
    // 노트는 17 / 3 을 5.66 으로 자른다
    expect(last("rr", rr, 4).avg!.waiting).toBeCloseTo(17 / 3, 9);
    const ten = P([
      ["A", 0, 10],
      ["B", 0, 10],
      ["C", 0, 10],
    ]);
    expect(last("rr", ten, 1).avg!.turnaround).toBe(29);
    expect(last("rr", ten, 10).avg!.turnaround).toBe(20);
  });
});

describe("불변식 (CASE-245, CASE-246)", () => {
  const next = rng(20261216);
  const sets = Array.from({ length: 300 }, () => randomProcs(next, 2 + Math.floor(next() * 4)));
  it("무작위 300벌: SRTF 의 평균 대기가 FCFS, SJF, RR 보다 길지 않다", () => {
    for (const procs of sets) {
      const srtf = last("srtf", procs).avg!.waiting;
      for (const p of ["fcfs", "sjf", "rr"] as const)
        for (const q of [1, 2, 3])
          expect(srtf).toBeLessThanOrEqual(last(p, procs, q).avg!.waiting + 1e-9);
    }
  });
  it("무작위 300벌: 대기 = 반환 - 버스트, 토막 길이 합 = 끝 시각, 실행 토막 합 = 버스트 합, 응답 <= 대기", () => {
    for (const procs of sets)
      for (const p of SCENARIOS) {
        const s = last(p, procs);
        procs.forEach((pr, i) => {
          const r = s.rows[i];
          expect(r.waited).toBe(r.finish! - pr.arrival - pr.burst);
          expect(r.firstRun! - pr.arrival).toBeLessThanOrEqual(r.waited);
          expect(r.remaining).toBe(0);
        });
        expect(s.gantt.reduce((a, g) => a + g.end - g.start, 0)).toBe(s.time);
        expect(
          s.gantt.filter((g) => g.proc !== null).reduce((a, g) => a + g.end - g.start, 0),
        ).toBe(procs.reduce((a, x) => a + x.burst, 0));
        // 이웃한 토막은 서로 다른 프로세스
        for (let k = 1; k < s.gantt.length; k++)
          expect(s.gantt[k].proc).not.toBe(s.gantt[k - 1].proc);
        // 비선점 정책은 선점하지 않는다
        if (p === "fcfs" || p === "sjf") expect(s.preemptions).toBe(0);
      }
  });
  it("도착 사이에 빈틈이 있으면 CPU 가 노는 토막이 생기고 그렇게 설명한다", () => {
    const st = simulate(
      "fcfs",
      P([
        ["A", 0, 1],
        ["B", 3, 1],
      ]),
    );
    expect(chart(st.at(-1)!)).toBe("A0-1 -1-3 B3-4");
    expect(st[2].running).toBeNull();
  });
});

describe("단계와 문구", () => {
  const all = SCENARIOS.flatMap((sc) =>
    (["ko", "en"] as const).map((locale) => ({ sc, locale, frames: schedFrames(sc, locale) })),
  );
  it("두 언어의 단계 수와 상태가 같다", () => {
    for (const sc of SCENARIOS) {
      const ko = schedFrames(sc, "ko").map((f) => stateLine(f.state));
      const en = schedFrames(sc, "en").map((f) => stateLine(f.state));
      expect(ko).toEqual(en);
      expect(ko).toHaveLength(14);
    }
  });
  it("stateLine 은 시나리오 안에서 단계마다 다르다", () => {
    for (const sc of SCENARIOS) {
      const lines = schedFrames(sc, "ko").map((f) => stateLine(f.state));
      expect(new Set(lines).size).toBe(lines.length);
    }
  });
  it("한국어 설명은 니다. 로 끝나고, 닫는 괄호 바로 뒤에 조사를 붙이지 않는다", () => {
    for (const { locale, frames } of all)
      for (const f of frames) {
        if (locale === "ko") expect(f.caption).toMatch(/니다\.$/);
        else expect(f.caption).toMatch(/\.$/);
        expect(f.caption).not.toMatch(/[)\]][은는이가을를에의와과도로]/);
      }
  });
  it("금지 글리프(긴 줄표, 유니코드 화살표, 원문자, 말줄임표, 굵게 표시)가 없다", () => {
    const banned = /[\u2014\u2013\u2190-\u21ff\u2460-\u24ff\u2026\u2794\u27a1]|\*\*/;
    for (const { frames } of all) for (const f of frames) expect(f.caption).not.toMatch(banned);
    for (const l of ["ko", "en"] as const)
      for (const v of Object.values(SCENARIO_LABELS[l])) expect(v).not.toMatch(banned);
  });
  it("시작 단계는 0 시각, 끝 단계는 평균과 모든 프로세스의 끝난 시각을 가진다", () => {
    for (const sc of SCENARIOS) {
      const st = simulate(sc);
      expect(st[0].stage).toBe("idle");
      expect(st[0].gantt).toEqual([]);
      const end = st.at(-1)!;
      expect(end.stage).toBe("done");
      expect(end.rows.every((r) => r.finish !== null)).toBe(true);
      expect(end.avg).not.toBeNull();
      expect(st.slice(1, -1).map((s) => s.time)).toEqual([...Array(12).keys()]);
    }
  });
  it("조사 도우미: 1 이, 2 가, 3 을, 7 을, 1 로, 2 로, 3 으로, 6 으로, 소수 둘째 자리", () => {
    expect(josa(1, "이", "가")).toBe("1 이");
    expect(josa(2, "이", "가")).toBe("2 가");
    expect(josa(3, "을", "를")).toBe("3 을");
    expect(josa(7, "을", "를")).toBe("7 을");
    expect([ro(1), ro(2), ro(3), ro(6)]).toEqual(["1 로", "2 로", "3 으로", "6 으로"]);
    expect([fmt(4), fmt(0.5), fmt(4.75)]).toEqual(["4.00", "0.50", "4.75"]);
  });
});
