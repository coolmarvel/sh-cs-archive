// 경쟁 상태와 임계 구역 장면의 값 (OS-011).
import { describe, expect, it } from "vitest";
import { allOutcomes, scenarios } from "./frames";

const [space, order, overlap] = scenarios("ko");
const last = <T>(xs: readonly T[]) => xs[xs.length - 1];

describe("경쟁 상태", () => {
  it("함께와 따로: r 은 스레드마다 따로, count 는 하나", () => {
    const s = space.frames.map((f) => f.state);
    expect(s[1].r).toEqual({ T1: 1, T2: null });
    expect(s[2].r).toEqual({ T1: 1, T2: 1 });
    // T1 이 제 r 을 바꿔도 T2 의 r 은 그대로
    expect(s[3].r).toEqual({ T1: 2, T2: 1 });
    expect(s[3].count).toBe(1);
    expect(s[4].count).toBe(2);
    expect(last(s).r.T2).toBe(1);
    expect(last(s).summary).toBe(true);
  });

  it("차례 둘: 줄을 통째로 돌려도 T1 먼저면 3, T2 먼저면 4", () => {
    const s = order.frames.map((f) => f.state);
    expect(s.map((x) => x.count)).toEqual([1, 2, 3, 1, 2, 4, 4]);
    expect(last(s).results).toEqual([
      { order: "T1T2", value: 3 },
      { order: "T2T1", value: 4 },
    ]);
  });

  it("읽기가 겹치면 둘 다 1 을 읽어 2, 끝에서 결과 셋을 모은다", () => {
    const s = overlap.frames.map((f) => f.state);
    expect(s[2].r).toEqual({ T1: 1, T2: 1 });
    expect(s[3].count).toBe(2);
    expect(s[4].count).toBe(2);
    expect(last(s).results.map((r) => r.value)).toEqual([3, 4, 2]);
  });

  it("모든 끼워 넣기의 결과는 2, 3, 4 이고, 한 스레드의 읽기와 쓰기를 한 잠금으로 감싸면 3 과 4 만 남는다", () => {
    expect(allOutcomes()).toEqual([2, 3, 4]);
    expect(allOutcomes(true)).toEqual([3, 4]);
  });

  it("두 언어의 단계 수가 같다", () => {
    expect(scenarios("en").map((x) => x.frames.length)).toEqual([6, 7, 6]);
    expect([space, order, overlap].map((x) => x.frames.length)).toEqual([6, 7, 6]);
  });
});
