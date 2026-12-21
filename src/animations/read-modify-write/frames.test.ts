// 더하기 한 줄도 세 걸음 장면의 값 (OS-011).
import { describe, expect, it } from "vitest";
import { LISTING, lost, scenarios } from "./frames";

const [seq, sw, multi] = scenarios("ko");
const last = <T>(xs: readonly T[]) => xs[xs.length - 1];

describe("읽고 고치고 쓰기", () => {
  it("한 줄은 세 명령, lock 이 붙은 쪽은 한 명령", () => {
    expect(LISTING.three).toHaveLength(3);
    expect(LISTING.add).toEqual(["addl $1, count"]);
    expect(LISTING.lockadd[0].startsWith("lock ")).toBe(true);
  });

  it("차례대로: 50 에서 두 번 더해 52, 잃은 증가 0", () => {
    const s = seq.frames.map((f) => f.state);
    expect(s.map((x) => x.count)).toEqual([50, 50, 50, 51, 51, 51, 52, 52]);
    expect(s[2].t.T1.reg).toBe(51);
    expect(s[4].t.T2.reg).toBe(51);
    expect(last(s).done).toBe(2);
    expect(lost(last(s))).toBe(0);
  });

  it("끼어들기: OSTEP 그림 26.7 의 값대로 51, 하나 잃음", () => {
    const s = sw.frames.map((f) => f.state);
    // 3단계: 인터럽트로 T1 의 레지스터 51 을 저장하고 T2 를 올린다
    expect(s[3].t.T1).toMatchObject({ state: "saved", reg: 51, at: 2 });
    expect(s[3].cpu).toEqual(["T2"]);
    expect(s[4].t.T2.reg).toBe(50);
    expect(s[6].count).toBe(51);
    // 7단계: T1 이 돌아오면 저장해 둔 51 이 그대로
    expect(s[7].t.T1).toMatchObject({ state: "run", reg: 51 });
    expect(s[8].count).toBe(51);
    expect(last(s).done).toBe(2);
    expect(lost(last(s))).toBe(1);
  });

  it("CPU 둘: lock 없는 한 명령은 하나 잃고, lock 이 붙으면 52", () => {
    const s = multi.frames.map((f) => f.state);
    expect(s[1].t.T1.reg).toBe(50);
    expect(s[1].t.T2.reg).toBe(50);
    expect(s[2].count).toBe(51);
    expect(lost(s[2])).toBe(1);
    expect(s[3].listing).toBe("lockadd");
    expect(s[3].t.T2.state).toBe("wait");
    expect(s[4].count).toBe(51);
    expect(s[5].count).toBe(52);
    expect(lost(last(s))).toBe(0);
  });

  it("끝 단계는 앞 단계의 모습에 정리만 더한다", () => {
    for (const sc of [seq, sw, multi]) {
      const f = sc.frames.map((x) => x.state);
      expect(last(f).summary).toBe(true);
      expect({ ...last(f), summary: false, act: [] }).toEqual({ ...f[f.length - 2], act: [] });
    }
  });

  it("두 언어의 단계 수가 같다", () => {
    expect(scenarios("en").map((x) => x.frames.length)).toEqual([8, 10, 7]);
  });
});
