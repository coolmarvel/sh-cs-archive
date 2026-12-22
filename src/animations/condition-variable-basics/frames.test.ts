import { describe, expect, it } from "vitest";
import { runLostSignal, runWithLock, scenarios } from "./frames";

describe("condition-variable-basics frames", () => {
  it("잠금과 함께 시나리오에서 wait 는 m 을 놓고 cv 에서 잠들며, signal 뒤 P 가 풀고 나서야 C 가 m 을 다시 얻는다", () => {
    const states = runWithLock();
    // 2단계: wait(cv, m) 로 m 해제 + cv 잠듦
    expect(states[2].owner).toBeNull();
    expect(states[2].spot.C).toBe("cv");
    // 4단계: signal 직후 P 가 아직 주인, C 는 m 대기
    expect(states[4].owner).toBe("P");
    expect(states[4].spot.C).toBe("lockWait");
    // 6단계: C 가 m 을 다시 얻음
    expect(states[6].owner).toBe("C");
    expect(states[6].spot.C).toBe("room");
    expect(states[states.length - 1].done).toEqual({ P: true, C: true });
  });

  it("사라진 신호 시나리오에서 빈 cv 에 보낸 signal 이 사라지고 C 는 item = A 가 있는데도 cv 에서 영원히 잠든다", () => {
    const states = runLostSignal();
    expect(states[3].signalLost).toBe(true);
    expect(states[3].done.P).toBe(true);
    expect(states[4].item).toBe("A");
    expect(states[4].spot.C).toBe("cv");
    expect(states[4].stuck).toBe(true);
  });

  it("두 언어의 시나리오와 단계 수가 같다", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko).toHaveLength(2);
    expect(ko.map((s) => s.frames.length)).toEqual(en.map((s) => s.frames.length));
  });
});
