import { describe, expect, it } from "vitest";
import { runBroadcast, runOneCv, runTwoCv, scenarios } from "./frames";

describe("two-condition-variables frames", () => {
  it("조건 변수 하나 + signal 은 C1 이 C2 를 깨운 뒤 셋 모두 cv 에서 잠든다", () => {
    const states = runOneCv();
    expect(states[5].place.C2).toBe("ready");
    expect(states[5].place.P).toBe("cv");
    expect(states[7].allAsleep).toBe(true);
    expect(states[7].cvQueue).toEqual(["P", "C1", "C2"]);
  });

  it("조건 변수 둘 + signal 은 C1 이 not_full 로 P 만 깨우고 헛깨어남이 0 이다", () => {
    const states = runTwoCv();
    expect(states[4].place.P).toBe("ready");
    expect(states[4].notEmptyQueue).toEqual(["C2"]);
    for (const s of states) {
      expect(s.allAsleep).toBe(false);
      expect(s.wastedWakeups).toBe(0);
    }
  });

  it("broadcast 는 멈추지 않고 B 까지 꺼내지만 C2 헛깨어남 1회가 생긴다", () => {
    const states = runBroadcast();
    expect(states[2].wastedWakeups).toBe(1);
    expect(states[3].buf).toBe("B");
    expect(states[4].buf).toBeNull();
    for (const s of states) expect(s.allAsleep).toBe(false);
  });

  it("두 언어의 시나리오와 단계 수가 같다", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko).toHaveLength(3);
    expect(ko.map((s) => s.frames.length)).toEqual(en.map((s) => s.frames.length));
  });
});
