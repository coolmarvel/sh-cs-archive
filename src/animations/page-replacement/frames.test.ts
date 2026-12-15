import { describe, expect, it } from "vitest";
import {
  BELADY,
  CLOCK_REFS,
  SCENARIOS,
  SCENARIO_LABELS,
  SCENARIO_SETUP,
  josa,
  replacementFrames,
  ro,
  simulate,
  stateLine,
  type Policy,
  type Ref,
  type ReplacementScenario,
  type ReplacementState,
} from "./frames";

const states = (sc: ReplacementScenario) => replacementFrames(sc, "ko").map((f) => f.state);
const last = (sc: ReplacementScenario) => states(sc).at(-1)!;
/** 피해자로 고른 페이지를 차례대로 */
const victims = (sc: ReplacementScenario) =>
  states(sc)
    .filter((s) => s.stage === "victim")
    .map((s) => s.slots[s.victim!].page);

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
function randomRefs(next: () => number, n: number, pages: number, writes = false): Ref[] {
  return Array.from({ length: n }, () => ({
    page: 1 + Math.floor(next() * pages),
    write: writes && next() < 0.3,
  }));
}

describe("OPT, 3칸, Belady 참조열 (CASE-160)", () => {
  it("부재 7번, 적중 5번, 18단계", () => {
    const s = last("opt");
    expect([s.faults, s.hits, s.writeBacks]).toEqual([7, 5, 0]);
    expect(states("opt")).toHaveLength(18);
  });
  it("가장 늦게 쓰일 페이지를 내보낸다: 3, 4, 그다음은 다시 안 쓰이는 1, 3", () => {
    expect(victims("opt")).toEqual([3, 4, 1, 3]);
    const at4 = states("opt")[4];
    expect(stateLine(at4)).toBe("opt 4/12 4 victim; [1:n5 2:n6 3:n10*]; faults 4 hits 0 wb 0");
  });
  it("다시 안 쓰이는 페이지가 둘이면 앞 프레임을 고른다고 설명한다", () => {
    const f = replacementFrames("opt", "ko")[12];
    expect(f.state.stage).toBe("victim");
    expect(f.caption).toContain("앞 프레임에 있는 페이지 1 을 내보냅니다.");
    expect(replacementFrames("opt", "en")[12].caption).toContain("page 1, is evicted.");
  });
});

describe("FIFO, 3칸과 4칸 (CASE-161, CASE-162)", () => {
  it("3칸: 부재 9번, 내보낸 순서 1, 2, 3, 4, 1, 2", () => {
    expect([last("fifo3").faults, last("fifo3").hits]).toEqual([9, 3]);
    expect(victims("fifo3")).toEqual([1, 2, 3, 4, 1, 2]);
  });
  it("4칸: 부재 10번으로 3칸보다 많다 (Belady 의 이상 현상)", () => {
    expect([last("fifo4").faults, last("fifo4").hits]).toEqual([10, 2]);
    expect(victims("fifo4")).toEqual([1, 2, 3, 4, 5, 1]);
    expect(last("fifo4").faults).toBeGreaterThan(last("fifo3").faults);
    expect(replacementFrames("fifo4", "ko").at(-1)!.caption).toContain("Belady 의 이상 현상");
  });
  it("적중해도 들어온 때가 바뀌지 않는다", () => {
    const s = states("fifo3");
    const hit = s.findIndex((x) => x.stage === "hit");
    expect(s[hit].slots.map((x) => x.loadedAt)).toEqual(s[hit - 1].slots.map((x) => x.loadedAt));
  });
});

describe("LRU, 3칸 (CASE-163)", () => {
  it("부재 10번, 내보낸 순서 1, 2, 3, 4, 5, 1, 2", () => {
    expect([last("lru").faults, last("lru").hits]).toEqual([10, 2]);
    expect(victims("lru")).toEqual([1, 2, 3, 4, 5, 1, 2]);
  });
  it("적중하면 마지막 사용 때가 지금이 된다", () => {
    const s = states("lru").find((x) => x.stage === "hit" && x.pos === 7)!;
    expect(s.slots.find((x) => x.page === 1)!.usedAt).toBe(8);
  });
  it("4칸이면 8번으로 줄어든다", () => {
    expect(simulate("lru", BELADY, 4).faults).toBe(8);
  });
});

describe("시계, 3칸, 쓰기가 섞인 참조열 (CASE-164)", () => {
  it("부재 6번, 적중 4번, 되쓰기 1번, 22단계", () => {
    const s = last("clock");
    expect([s.faults, s.hits, s.writeBacks]).toEqual([6, 4, 1]);
    expect(states("clock")).toHaveLength(22);
  });
  it("A 를 지우는 걸음은 3, 1, 3번이고 내보낸 페이지는 2, 3, 4", () => {
    const s = states("clock");
    const scans = (pos: number) => s.filter((x) => x.stage === "scan" && x.pos === pos).length;
    expect([scans(5), scans(7), scans(9)]).toEqual([3, 1, 3]);
    expect(victims("clock")).toEqual([2, 3, 4]);
  });
  it("자주 쓰인 페이지 1 은 끝까지 남는다", () => {
    for (const x of states("clock").slice(2))
      expect(x.slots.some((sl) => sl.page === 1)).toBe(true);
  });
  it("더티 페이지 3 을 내보낼 때만 되쓰기", () => {
    const s = states("clock");
    const wb = s.filter((x) => x.stage === "victim" && x.writeBack);
    expect(wb).toHaveLength(1);
    expect(wb[0].slots[wb[0].victim!].page).toBe(3);
    expect(stateLine(s[13])).toBe(
      "clock 8/10 2 victim writeback; [4:A- 1:-D 3:-D*]; hand 2; faults 5 hits 3 wb 0",
    );
  });
  it("같은 참조열에서 FIFO 7번, LRU 6번, OPT 5번", () => {
    expect(simulate("fifo", CLOCK_REFS, 3).faults).toBe(7);
    expect(simulate("lru", CLOCK_REFS, 3).faults).toBe(6);
    expect(simulate("opt", CLOCK_REFS, 3).faults).toBe(5);
    expect(simulate("clock", CLOCK_REFS, 3)).toMatchObject({ faults: 6, writeBacks: 1 });
    // FIFO 는 자주 쓰인 더티 페이지 1 까지 내보내 되쓰기가 둘
    expect(simulate("fifo", CLOCK_REFS, 3).writeBacks).toBe(2);
  });
});

const ANOMALY_COUNT = 21;

describe("정책의 성질", () => {
  it("레슨의 표: Belady 참조열에서 3칸, 4칸, 5칸의 부재 수", () => {
    const table = (["opt", "fifo", "lru", "clock"] as Policy[]).map((p) =>
      [3, 4, 5].map((n) => simulate(p, BELADY, n).faults),
    );
    expect(table).toEqual([
      [7, 6, 5],
      [9, 10, 5],
      [10, 8, 5],
      [9, 10, 5],
    ]);
  });
  it("Belady 참조열에서 모든 A 가 켜진 채로 도는 시계는 FIFO 와 같은 페이지를 남긴다", () => {
    expect(simulate("clock", BELADY, 3).resident).toEqual(simulate("fifo", BELADY, 3).resident);
  });
  it("LRU 는 스택 성질: 칸을 하나 늘리면 매 순간 남은 페이지가 그 전 집합을 포함한다", () => {
    const next = rng(16);
    for (let t = 0; t < 300; t++) {
      const refs = randomRefs(next, 20, 7);
      for (const n of [2, 3, 4, 5]) {
        const a = simulate("lru", refs, n).resident;
        const b = simulate("lru", refs, n + 1).resident;
        a.forEach((set, i) => expect(set.every((p) => b[i].includes(p))).toBe(true));
        expect(simulate("lru", refs, n + 1).faults).toBeLessThanOrEqual(
          simulate("lru", refs, n).faults,
        );
      }
    }
  });
  it("OPT 는 어떤 참조열에서도 다른 정책보다 부재가 많지 않다", () => {
    const next = rng(160);
    for (let t = 0; t < 300; t++) {
      const refs = randomRefs(next, 24, 6, true);
      for (const n of [2, 3, 4]) {
        const opt = simulate("opt", refs, n).faults;
        for (const p of ["fifo", "lru", "clock"] as Policy[])
          expect(opt).toBeLessThanOrEqual(simulate(p, refs, n).faults);
      }
    }
  });
  it("FIFO 의 이상 현상은 무작위 참조열에서 드물다: 길이 20, 페이지 6종 2만 개 가운데 21개", () => {
    const next = rng(1969);
    let found = 0;
    for (let t = 0; t < 20000; t++) {
      const refs = randomRefs(next, 20, 6);
      if (simulate("fifo", refs, 4).faults > simulate("fifo", refs, 3).faults) found++;
    }
    expect(found).toBe(ANOMALY_COUNT);
  });
});

describe("장면 프레임", () => {
  it("단계로 센 수가 simulate 와 같고, 끝 상태의 페이지 집합도 같다", () => {
    for (const sc of SCENARIOS) {
      const { policy, frames, refs } = SCENARIO_SETUP[sc];
      const sim = simulate(policy, refs, frames);
      const s = last(sc);
      expect([s.faults, s.writeBacks]).toEqual([sim.faults, sim.writeBacks]);
      expect(
        s.slots
          .map((x) => x.page!)
          .filter((p) => p !== null)
          .sort((a, b) => a - b),
      ).toEqual(sim.resident.at(-1));
      expect(s.marks.filter((m) => m === "fault")).toHaveLength(s.faults);
      expect(s.marks.filter((m) => m === "hit")).toHaveLength(s.hits);
      expect(s.faults + s.hits).toBe(refs.length);
    }
  });
  it("피해자 단계 다음은 언제나 같은 참조의 올리기 단계", () => {
    for (const sc of SCENARIOS) {
      const s = states(sc);
      s.forEach((x, i) => {
        if (x.stage === "victim") {
          expect(s[i + 1].stage).toBe("load");
          expect(s[i + 1].pos).toBe(x.pos);
          expect(s[i + 1].slots[x.victim!].page).toBe(x.refs[x.pos].page);
        }
      });
    }
  });
  it("바뀐 칸 열쇠는 정해진 것만 쓴다", () => {
    const ok = /^(ref\d+|slot\d|hand|victim|faults|hits|writeBacks)$/;
    for (const sc of SCENARIOS)
      for (const x of states(sc))
        for (const c of x.changed) {
          expect(c).toMatch(ok);
          if (c.startsWith("slot")) expect(Number(c.slice(4))).toBeLessThan(x.slots.length);
        }
  });
  it("두 언어의 단계와 상태가 같다", () => {
    for (const sc of SCENARIOS) {
      const ko = replacementFrames(sc, "ko");
      const en = replacementFrames(sc, "en");
      expect(en).toHaveLength(ko.length);
      ko.forEach((f, i) => expect(stateLine(en[i].state)).toBe(stateLine(f.state)));
    }
  });
  it("설명 글: 한국어는 '니다.' 로 끝나고, 금지 글리프, 굵게, 괄호 바로 뒤 조사가 없다", () => {
    const banned =
      /[\u2014\u2013\u2190-\u21ff\u27f5-\u27ff\u2460-\u24ff\u2776-\u2793\u{1f300}-\u{1faff}\u2600-\u27bf\u2026]/u;
    for (const sc of SCENARIOS) {
      for (const f of replacementFrames(sc, "ko")) {
        expect(f.caption.endsWith("니다.")).toBe(true);
        expect(f.caption).not.toMatch(/[)\]][은는이가을를에의와과도로][ ,.]/);
        expect(f.caption).not.toMatch(banned);
        expect(f.caption).not.toMatch(/\*\*/);
        expect(f.caption).not.toMatch(/[<>{}]/);
      }
      for (const f of replacementFrames(sc, "en")) {
        expect(f.caption).not.toMatch(banned);
        expect(f.caption).not.toMatch(/[ㄱ-힣]/);
      }
    }
  });
  it("시나리오 이름표가 두 언어에 다 있다", () => {
    for (const sc of SCENARIOS) {
      expect(SCENARIO_LABELS.ko[sc].length).toBeGreaterThan(0);
      expect(SCENARIO_LABELS.en[sc].length).toBeGreaterThan(0);
    }
  });
});

describe("숫자 뒤 조사", () => {
  it("받침에 따라 은/는, 을/를, 로/으로", () => {
    expect([1, 2, 3, 4, 5].map((n) => josa(n, "은", "는"))).toEqual([
      "1 은",
      "2 는",
      "3 은",
      "4 는",
      "5 는",
    ]);
    expect([0, 1, 2, 3, 6, 7, 8, 10, 12].map(ro)).toEqual([
      "0 으로",
      "1 로",
      "2 로",
      "3 으로",
      "6 으로",
      "7 로",
      "8 로",
      "10 으로",
      "12 로",
    ]);
  });
});

describe("상태 한 줄", () => {
  it("시작과 끝", () => {
    const s0: ReplacementState = states("fifo3")[0];
    expect(stateLine(s0)).toBe("fifo3 0/12 idle; [- - -]; faults 0 hits 0 wb 0");
    expect(stateLine(last("fifo4"))).toBe(
      "fifo4 12/12 5 done; [4:t11 5:t12 2:t9 3:t10]; faults 10 hits 2 wb 0",
    );
  });
});
