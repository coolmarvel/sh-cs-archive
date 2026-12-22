import { describe, expect, it } from "vitest";
import { insideThreads, runMutexCheck, runSemBug, scenarios } from "./frames";

describe("binary-semaphore-vs-mutex frames", () => {
  it("이진 세마포어에서 남의 post 로 둘이 함께 들어가고 끝에는 s 가 2 가 된다", () => {
    const states = runSemBug();
    expect(states[2].t2Result).toBe("ok");
    expect(states[2].sem).toBe(1);
    expect(insideThreads(states[3])).toEqual(["T1", "T3"]);
    expect(states[states.length - 1].sem).toBe(2);
    for (const s of states) expect(s.owner).toBeNull();
  });

  it("오류 검사 뮤텍스는 남의 unlock 을 EPERM 으로 거절하고 방 안을 늘 1 이하로 지킨다", () => {
    const states = runMutexCheck();
    expect(states[2].t2Result).toBe("eperm");
    expect(states[2].owner).toBe("T1");
    expect(states[3].waiting).toEqual(["T3"]);
    for (const s of states) expect(insideThreads(s).length).toBeLessThanOrEqual(1);
  });

  it("두 언어의 시나리오와 단계 수가 같다", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko).toHaveLength(2);
    expect(ko.map((s) => s.frames.length)).toEqual(en.map((s) => s.frames.length));
  });
});
