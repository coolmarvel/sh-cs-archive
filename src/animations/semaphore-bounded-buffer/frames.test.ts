import { describe, expect, it } from "vitest";
import { runMutexOutside, runRightOrder, scenarios } from "./frames";

describe("semaphore-bounded-buffer frames", () => {
  it("바른 순서에서는 모든 단계에서 empty + full + inFlight = 2 이고 누구도 mutex 를 쥔 채 잠들지 않는다", () => {
    const states = runRightOrder();
    for (const s of states) {
      expect(s.sem.empty + s.sem.full + s.inFlight).toBe(2);
      expect(s.p.status === "sleep" && s.p.holdsMutex).toBe(false);
      expect(s.c.status === "sleep" && s.c.holdsMutex).toBe(false);
      expect(s.deadlock).toBe(false);
    }
    expect(states[states.length - 1].buf).toEqual(["C", "B"]);
  });

  it("잠금 먼저 순서에서는 C 가 mutex 를 쥔 채 full 에서 잠들고 P 가 mutex 에서 막혀 교착 상태가 된다", () => {
    const states = runMutexOutside();
    expect(states[2].c.status).toBe("sleep");
    expect(states[2].c.holdsMutex).toBe(true);
    expect(states[3].p.status).toBe("sleep");
    expect(states[3].deadlock).toBe(true);
    expect(states[3].sem).toEqual({ empty: 2, mutex: 0, full: 0 });
  });

  it("두 언어의 시나리오와 단계 수가 같다", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko).toHaveLength(2);
    expect(ko.map((s) => s.frames.length)).toEqual(en.map((s) => s.frames.length));
  });
});
