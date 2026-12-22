import { describe, expect, it } from "vitest";
import { countSlots, runBackpressure, runShutdown, scenarios } from "./frames";

describe("blocking-bounded-queue frames", () => {
  it("배압 시나리오에서 큐 항목 수는 늘 2 이하이고 세 정책이 EAGAIN, ETIMEDOUT, 막힘 뒤 성공으로 갈린다", () => {
    const states = runBackpressure();
    for (const s of states) expect(countSlots(s)).toBeLessThanOrEqual(2);
    expect(states[2].threads.find((t) => t.id === "P1")?.noteEn).toBe("EAGAIN");
    expect(states[5].threads.find((t) => t.id === "P2")?.noteEn).toBe("ETIMEDOUT");
    expect(states[7].slots).toEqual(["J5", "J2"]);
  });

  it("종료 시나리오에서 closed = 1 과 broadcast 뒤 두 소비자 모두 done 으로 끝난다", () => {
    const states = runShutdown();
    expect(states[3].closed).toBe(true);
    const last = states[states.length - 1];
    expect(last.threads.every((t) => t.state === "done")).toBe(true);
    expect(countSlots(last)).toBe(0);
  });

  it("두 언어의 시나리오와 단계 수가 같다", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko).toHaveLength(2);
    expect(ko.map((s) => s.frames.length)).toEqual(en.map((s) => s.frames.length));
  });
});
