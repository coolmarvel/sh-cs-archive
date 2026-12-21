import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

describe("visibility-and-atomicity 장면", () => {
  const [plain, atomic, split] = scenarios("ko");
  const last = (frames: typeof plain.frames) => frames[frames.length - 1].state;

  it("평범한 깃발: stop 은 1 이 되지만 T2 는 한 번만 읽고 r 은 0 에 머문다", () => {
    const s = last(plain.frames);
    expect(s.memory).toEqual([{ name: "stop", value: 1 }]);
    expect(s.loads).toBe(1);
    expect(s.threads[1].reg?.value).toBe(0);
    expect(s.threads[1].finished).toBe(false);
    expect(s.threads[1].stuck).toBe(true);
    expect(s.verdict).toBe("forever");
    // 반복문은 자기 줄(2)로 돌아간다
    expect(s.threads[1].lines[1]).toEqual({ op: "loop", to: 2 });
  });

  it("원자적 깃발: 돌 때마다 읽어 1 을 보고 반복문을 나온다", () => {
    const s = last(atomic.frames);
    expect(s.threads[1].lines[1]).toEqual({ op: "loop", to: 1 });
    expect(s.loads).toBe(3);
    expect(s.threads[1].reg?.value).toBe(1);
    expect(s.threads[1].finished).toBe(true);
    expect(s.verdict).toBe("stopped");
    // 1 을 본 읽기는 stop = 1 을 쓴 다음 단계에 있다
    const wrote = atomic.frames.findIndex((f) => f.state.wrote === 0);
    const sawOne = atomic.frames.findIndex((f) => f.state.threads[1].reg?.value === 1);
    expect(sawOne).toBe(wrote + 1);
  });

  it("원자적 읽기 + 원자적 쓰기: 두 번 더했는데 count 는 1 이다", () => {
    const s = last(split.frames);
    expect(s.memory).toEqual([{ name: "count", value: 1 }]);
    expect(s.threads.map((t) => t.reg?.value)).toEqual([0, 0]);
    expect(s.verdict).toBe("lost");
    expect(s.loads).toBeNull();
  });

  it("T1 은 잠든 동안 잠자기 줄에 머문다", () => {
    for (const sc of [plain, atomic]) {
      const states = sc.frames.map((f) => f.state.threads[0]);
      const woke = states.findIndex((t) => t.done === 2);
      states.slice(1, woke).forEach((t) => expect(t.sleeping).toBe(true));
      expect(states[woke].sleeping).toBe(false);
    }
  });

  it("두 언어의 상태가 같다", () => {
    const en = scenarios("en");
    scenarios("ko").forEach((s, i) =>
      expect(s.frames.map((f) => f.state)).toEqual(en[i].frames.map((f) => f.state)),
    );
  });
});
