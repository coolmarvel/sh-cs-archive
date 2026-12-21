// 윈도우 스레드 우선순위 장면의 값 (OS-018, CASE-267).
import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const [order, boost, auto] = scenarios("ko");

describe("윈도우 장면", () => {
  it("시나리오마다 퀀텀 일곱 칸과 정리 한 단계", () => {
    for (const s of [order, boost, auto]) {
      expect(s.frames).toHaveLength(9);
      expect(s.frames.at(-2)!.state.gantt).toHaveLength(7);
    }
  });
  it("부스트 시나리오의 U 는 8, 8, 10, 9, 8 로 움직인다", () => {
    expect(boost.frames.slice(0, 5).map((f) => f.state.prio[1])).toEqual([8, 8, 10, 9, 8]);
    expect(boost.frames[2].state.boosted).toEqual([1]);
  });
  it("AutoBoost 시나리오: 퀀텀 2 에 T1 이 잠금을 쥔 채 12, T3 은 막힘", () => {
    const s = auto.frames[2].state;
    expect(s.prio[0]).toBe(12);
    expect(s.holder).toBe(0);
    expect(s.blocked).toEqual([2]);
  });
});
