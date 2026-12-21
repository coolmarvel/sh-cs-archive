// 두 스레드가 백만 번씩 장면의 값 (OS-011).
import { describe, expect, it } from "vitest";
import { clashed, lost, scenarios, totalDone } from "./frames";

const [before, after, two] = scenarios("ko");
const last = <T>(xs: readonly T[]) => xs[xs.length - 1];

describe("잃은 증가", () => {
  it("쓰기 전에 밀리면 T2 의 조각 전체가 지워진다", () => {
    const s = before.frames.map((f) => f.state);
    expect(s.map((x) => x.count)).toEqual([0, 3, 3, 7, 4, 4]);
    // 2단계: T1 이 3 을 읽고 4 를 쥔다
    expect(s[2].held.T1).toBe(4);
    // 4단계: 4 를 쓰자 T2 의 +4 조각이 지워진다
    const t2 = s[4].bars.find((b) => b.who === "T2")!;
    expect(t2).toMatchObject({ kind: "run", n: 4, lost: true });
    expect(totalDone(last(s))).toBe(8);
    expect(lost(last(s))).toBe(4);
  });

  it("쓴 뒤에 밀리면 잃지 않는다", () => {
    const s = after.frames.map((f) => f.state);
    expect(s.map((x) => x.count)).toEqual([0, 3, 4, 8, 9, 9]);
    expect(s.every((x) => lost(x) === 0)).toBe(true);
    expect(s.every((x) => x.bars.every((b) => !b.lost))).toBe(true);
  });

  it("CPU 둘: 같은 때에 읽으면 하나씩 잃고, 엇갈리면 잃지 않는다", () => {
    const s = two.frames.map((f) => f.state);
    expect(s.map((x) => x.count)).toEqual([0, 0, 1, 3, 3, 4, 4]);
    expect(s.map(lost)).toEqual([0, 0, 1, 1, 1, 2, 2]);
    // 같은 열에 두 스레드의 조각이 함께 있다
    const col0 = s[1].bars.filter((b) => b.col === 0);
    expect(col0.map((b) => b.who)).toEqual(["T1", "T2"]);
    // 같은 때의 두 쓰기로 잃은 2, 5단계에만 count 를 빨강으로 칠한다
    expect(s.map(clashed)).toEqual([false, false, true, false, false, true, false]);
    for (const sc of [before, after]) expect(sc.frames.some((f) => clashed(f.state))).toBe(false);
  });

  it("열 차례는 시나리오의 모든 단계에서 같다", () => {
    for (const sc of [before, after, two]) {
      const cols = sc.frames.map((f) => JSON.stringify(f.state.cols));
      expect(new Set(cols).size).toBe(1);
    }
    expect(before.frames[0].state.cols).toEqual([3, 0, 4, 0]);
    expect(two.frames[0].state.cols).toEqual([0, 0, 1, 1, 0, 0]);
  });

  it("끝 단계는 앞 단계의 모습에 정리만 더한다", () => {
    for (const sc of [before, after, two]) {
      const f = sc.frames.map((x) => x.state);
      expect({ ...last(f), summary: false, fresh: [] }).toEqual({ ...f[f.length - 2], fresh: [] });
    }
  });

  it("두 언어의 단계 수가 같다", () => {
    expect(scenarios("en").map((x) => x.frames.length)).toEqual([6, 6, 7]);
  });
});
