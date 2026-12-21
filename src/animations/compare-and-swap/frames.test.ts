import { describe, expect, it } from "vitest";
import { Shared, scenarios } from "./frames";

describe("원자적 명령 모형", () => {
  it("CAS 는 같을 때만 바꾸고, 다르면 지금 값을 돌려준다", () => {
    const m = new Shared(5);
    expect(m.cas(4, 9)).toEqual({ ok: false, current: 5 });
    expect(m.value).toBe(5);
    expect(m.cas(5, 9)).toEqual({ ok: true, current: 5 });
    expect(m.value).toBe(9);
  });

  it("fetch-and-add 는 옛 값을 돌려주고 더한다", () => {
    const m = new Shared(7);
    expect(m.fetchAdd(1)).toBe(7);
    expect(m.value).toBe(8);
  });
});

describe("compare-and-swap 장면", () => {
  const [two, three, faa] = scenarios("ko");
  const last = (frames: typeof two.frames) => frames[frames.length - 1].state;

  it("스레드 둘: 더한 횟수만큼 count 가 늘고 실패는 한 번", () => {
    const s = last(two.frames);
    expect(s.count).toBe(2);
    expect(s.fails).toBe(1);
    expect(s.threads.map((t) => t.tries)).toEqual([1, 2]);
    expect(s.threads.every((t) => t.result === "ok")).toBe(true);
  });

  it("스레드 둘: 실패한 CAS 는 count 를 바꾸지 않고 지금 값을 old 로 준다", () => {
    const i = two.frames.findIndex((f) => f.state.threads[1].result === "fail");
    const before = two.frames[i - 1].state;
    const s = two.frames[i].state;
    expect(s.count).toBe(before.count);
    expect(s.changed).toBe(false);
    expect(s.threads[1].old).toBe(s.count);
  });

  it("스레드 셋: CAS 6 번에 실패 3 번, count 는 3", () => {
    const s = last(three.frames);
    expect(s.count).toBe(3);
    expect(s.fails).toBe(3);
    expect(s.threads.map((t) => t.tries)).toEqual([1, 2, 3]);
  });

  it("fetch-and-add: 실패 없이 0, 1, 2 를 돌려받는다", () => {
    const s = last(faa.frames);
    expect(s.count).toBe(3);
    expect(s.fails).toBe(0);
    expect(s.threads.map((t) => t.old)).toEqual([0, 1, 2]);
    expect(s.threads.map((t) => t.tries)).toEqual([1, 1, 1]);
  });

  it("어느 단계에서도 count 는 성공한 횟수와 같다", () => {
    for (const sc of [two, three, faa])
      for (const f of sc.frames) {
        const ok = f.state.threads.reduce((a, t) => a + t.tries, 0) - f.state.fails;
        expect(f.state.count).toBe(ok);
      }
  });

  it("읽고 계산한 단계에는 읽기도 남아 읽기 화살표와 주황 old 를 그릴 수 있다", () => {
    expect(two.frames[1].state.threads[0].acts).toEqual(["read", "compute"]);
    expect(two.frames[2].state.threads[1].acts).toEqual(["read", "compute"]);
    expect(three.frames[1].state.threads.every((t) => t.acts.includes("read"))).toBe(true);
    // 실패한 CAS 뒤에는 다시 읽지 않고 받은 값으로 계산만 한다
    expect(two.frames[5].state.threads[1].acts).toEqual(["compute"]);
    expect(two.frames[0].state.threads.every((t) => t.acts.length === 0)).toBe(true);
  });

  it("두 언어의 상태가 같다", () => {
    const en = scenarios("en");
    scenarios("ko").forEach((s, i) =>
      expect(s.frames.map((f) => f.state)).toEqual(en[i].frames.map((f) => f.state)),
    );
  });
});
