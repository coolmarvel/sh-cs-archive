import { describe, expect, it } from "vitest";
import { insideCount, runOrder, runThrottle, scenarios } from "./frames";

describe("semaphore-basics frames", () => {
  it("동시 3개 제한 시나리오에서 방 안 스레드 수는 늘 3 이하이고 s + 안의 수 = 3 이다", () => {
    const states = runThrottle();
    for (const s of states) {
      expect(insideCount(s)).toBeLessThanOrEqual(3);
      expect(s.sem).toBeGreaterThanOrEqual(0);
      expect(s.sem + insideCount(s)).toBe(3);
    }
    const last = states[states.length - 1];
    expect(last.sem).toBe(3);
    expect(last.waiting).toEqual([]);
    expect(last.threads.every((t) => last.done[t])).toBe(true);
  });

  it("0 으로 순서 맞추기 시나리오에서 P 는 C 가 data = 42 를 쓰고 post 한 뒤에만 읽는다", () => {
    const states = runOrder();
    expect(states[1].waiting).toEqual(["P"]);
    expect(states[2].data).toBe(42);
    expect(states[3].place.P).toBe("in");
    expect(states[3].done.C).toBe(true);
    expect(states[4].dataTouched).toBe("read");
    expect(states[states.length - 1].done.P).toBe(true);
  });

  it("두 언어의 시나리오 수와 단계 수가 같다", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko).toHaveLength(2);
    expect(ko.map((s) => s.frames.length)).toEqual(en.map((s) => s.frames.length));
  });
});
