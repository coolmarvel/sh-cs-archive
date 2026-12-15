import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import {
  CODE,
  RaceMachine,
  SCENARIOS,
  SCENARIO_LABELS,
  SCHEDULE,
  lost,
  raceFrames,
  stateLine,
  type RaceState,
  type ThreadName,
} from "./frames";

const th = (s: RaceState, name: ThreadName) => {
  const t = s.threads.find((x) => x.name === name);
  if (!t) throw new Error(name);
  return t;
};
const states = (sc: (typeof SCENARIOS)[number]) => raceFrames(sc, "ko").map((f) => f.state);

describe("끼어들기 (CASE-099)", () => {
  const st = states("interleave");

  it("단계 7개, 끝에 count 1 과 끝난 증가 2: 증가 하나를 잃는다", () => {
    expect(st).toHaveLength(7);
    const last = st[6];
    expect(last.count).toBe(1);
    expect(last.finished).toBe(2);
    expect(lost(last)).toBe(1);
  });

  it("두 스레드가 쓰기 전에 모두 0 을 읽는다", () => {
    expect(th(st[1], "T1").r).toBe(0);
    expect(th(st[2], "T2").r).toBe(0);
    expect(st[2].count).toBe(0);
    expect(st[4].count).toBe(1);
    expect(th(st[4], "T1").status).toBe("done");
    expect(th(st[5], "T2").r).toBe(1);
    expect(st[6].count).toBe(1);
  });

  it("장면 요약 전부", () => {
    expect(st.map(stateLine)).toEqual([
      "count=0 finished=0; T1 ready next=1 r=-; T2 ready next=1 r=-",
      "count=0 finished=0; T1 running next=2 r=0; T2 ready next=1 r=-",
      "count=0 finished=0; T1 ready next=2 r=0; T2 running next=2 r=0",
      "count=0 finished=0; T1 running next=3 r=1; T2 ready next=2 r=0",
      "count=1 finished=1; T1 done next=- r=1; T2 ready next=2 r=0",
      "count=1 finished=1; T1 done next=- r=1; T2 running next=3 r=1",
      "count=1 finished=2; T1 done next=- r=1; T2 done next=- r=1",
    ]);
  });
});

describe("뮤텍스 (CASE-100)", () => {
  const st = states("mutex");

  it("단계 12개, 끝에 count 2, 잃은 증가 없음, 잠금은 비어 있다", () => {
    expect(st).toHaveLength(12);
    const last = st[11];
    expect(last.count).toBe(2);
    expect(lost(last)).toBe(0);
    expect(last.lock).toEqual({ owner: null, waiting: [] });
  });

  it("T2 는 3단계에서 잠금을 만나 멈추고, T1 이 놓는 6단계까지 기다린다", () => {
    expect(st[1].lock?.owner).toBe("T1");
    expect(th(st[3], "T2").status).toBe("blocked");
    expect(th(st[3], "T2").next).toBe(1);
    expect(th(st[3], "T2").ran).toBe(1);
    expect(st[3].lock).toEqual({ owner: "T1", waiting: ["T2"] });
    for (const i of [3, 4, 5]) expect(th(st[i], "T2").status).toBe("blocked");
    expect(st[6].lock).toEqual({ owner: null, waiting: [] });
    expect(th(st[6], "T2").status).toBe("ready");
    expect(th(st[6], "T1").status).toBe("done");
    expect(st[7].lock?.owner).toBe("T2");
    expect(th(st[8], "T2").r).toBe(1);
  });

  it("잠금을 기다리는 동안에는 count 를 읽지 않는다: T2 의 r 은 7단계까지 비어 있다", () => {
    for (let i = 0; i <= 7; i++) expect(th(st[i], "T2").r).toBeNull();
  });

  it("멈춘 스레드를 순서표에 넣으면 기계가 거부한다", () => {
    const m = new RaceMachine("mutex");
    m.step("T1");
    m.step("T2");
    expect(() => m.step("T2")).toThrow();
  });

  it("주인이 아닌 스레드의 unlock 은 거부한다", () => {
    const m = new RaceMachine("mutex");
    m.step("T1");
    m.step("T1");
    m.step("T1");
    m.step("T1");
    m.owner = "T2";
    expect(() => m.step("T1")).toThrow();
  });
});

describe("CAS (CASE-101)", () => {
  const st = states("cas");

  it("단계 7개, 끝에 count 2", () => {
    expect(st).toHaveLength(7);
    expect(st[6].count).toBe(2);
    expect(lost(st[6])).toBe(0);
  });

  it("T1 의 CAS(0, 1) 은 성공, T2 의 CAS(0, 1) 은 실패하고 다시 읽는다", () => {
    expect(st[3].cas).toEqual({ thread: "T1", expected: 0, actual: 0, ok: true });
    expect(st[3].count).toBe(1);
    expect(st[4].cas).toEqual({ thread: "T2", expected: 0, actual: 1, ok: false });
    expect(st[4].count).toBe(1);
    expect(th(st[4], "T2").next).toBe(3);
    expect(th(st[5], "T2").r).toBe(1);
    expect(st[6].cas).toEqual({ thread: "T2", expected: 1, actual: 1, ok: true });
    expect(stateLine(st[4])).toBe(
      "count=1 finished=1; T1 done next=- r=0; T2 running next=3 r=0; cas T2 0!=1 fail",
    );
  });

  it("아무도 멈추지 않는다", () => {
    for (const s of st) for (const t of s.threads) expect(t.status).not.toBe("blocked");
  });
});

describe("공통", () => {
  it("단계 수 = 순서표 + 1, 두 언어의 상태가 같고 설명만 다르다", () => {
    for (const sc of SCENARIOS) {
      const ko = raceFrames(sc, "ko");
      const en = raceFrames(sc, "en");
      expect(ko).toHaveLength(SCHEDULE[sc].length + 1);
      expect(en.map((f) => f.state)).toEqual(ko.map((f) => f.state));
      ko.forEach((f, i) => expect(f.caption).not.toBe(en[i].caption));
    }
  });

  it("첫 단계는 바뀐 칸이 없고, 그 뒤 단계는 하나 이상 바뀐다", () => {
    for (const sc of SCENARIOS) {
      const st = states(sc);
      expect(st[0].changed).toEqual([]);
      for (const s of st.slice(1)) expect(s.changed.length).toBeGreaterThan(0);
    }
  });

  it("Frame.line 은 이번에 움직인 스레드가 실행한 줄이고 코드 범위 안이다", () => {
    for (const sc of SCENARIOS)
      raceFrames(sc, "ko").forEach((f, i) => {
        if (i === 0) expect(f.line).toBeUndefined();
        else {
          expect(f.line).toBeGreaterThanOrEqual(1);
          expect(f.line).toBeLessThanOrEqual(CODE[sc].length);
          const acting = f.state.threads.find((t) => t.ran !== null);
          expect(acting?.ran).toBe(f.line);
        }
      });
  });

  it("모든 단계에 두 언어 설명, 금지 글리프 없음, 괄호 바로 뒤 조사 없음", () => {
    const glyph = /[\u2014\u2013\u2026\u00d7\u2190-\u21ff\u2460-\u24ff]/;
    for (const lc of LOCALES)
      for (const sc of SCENARIOS)
        for (const f of raceFrames(sc, lc)) {
          expect(f.caption.length).toBeGreaterThan(10);
          expect(f.caption).not.toMatch(glyph);
          expect(f.caption).not.toMatch(/\)[가-힣]/);
        }
    for (const lc of LOCALES)
      for (const s of [...Object.values(SCENARIO_LABELS[lc]), ...Object.values(CODE).flat()])
        expect(s).not.toMatch(glyph);
  });

  it("코드 줄과 고르기 이름", () => {
    expect(CODE.interleave).toEqual(["int r = count;", "r = r + 1;", "count = r;"]);
    expect(CODE.mutex[0]).toBe("lock.lock();");
    expect(CODE.mutex[4]).toBe("lock.unlock();");
    expect(CODE.cas[3]).toBe("} while (!count.compareAndSet(r, r + 1));");
    expect(SCENARIO_LABELS.ko).toEqual({ interleave: "끼어들기", mutex: "뮤텍스", cas: "CAS" });
    expect(SCENARIO_LABELS.en).toEqual({ interleave: "Interleaving", mutex: "Mutex", cas: "CAS" });
  });
});
