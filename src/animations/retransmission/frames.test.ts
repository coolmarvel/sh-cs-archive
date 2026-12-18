import { describe, expect, it } from "vitest";
import { describe as say, scenarios, simulate } from "./frames";

const [timer, fast] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("재전송 (NET-003)", () => {
  it("3번을 잃으면 뒤따르는 조각이 둘뿐이라 타이머가 다시 보낸다", () => {
    const log = simulate(3);
    expect(Math.max(...log.map((s) => s.dups))).toBe(2);
    expect(log.filter((s) => s.resent).map((s) => [s.t, s.resent])).toEqual([
      [39, { seq: 3, why: "timer" }],
    ]);
    // 만료된 뒤 RTO 는 두 배다 (RFC 6298 5.5)
    expect(log.at(-1)).toMatchObject({ acked: 6, timer: null, rto: 56 });
  });

  it("2번을 잃으면 중복 ACK 셋째에 타이머보다 먼저 다시 보낸다", () => {
    const log = simulate(2);
    expect(log.filter((s) => s.resent).map((s) => [s.t, s.resent])).toEqual([
      [23, { seq: 2, why: "dups" }],
    ]);
    expect(log.find((s) => s.resent)!.timer).toBeLessThan(1);
    expect(log.at(-1)).toMatchObject({ acked: 6, timer: null, rto: 28 });
  });

  it("단계마다 사본은 확인받지 못한 것만 남는다", () => {
    expect(timer.map((s) => s.acked)).toEqual([1, 1, 3, 3, 3, 3, 3, 6]);
    expect(timer.map((s) => s.dups)).toEqual([0, 0, 0, 1, 2, 2, 2, 0]);
    expect(timer.map((s) => s.missing)).toEqual([null, null, 3, 3, 3, null, null, null]);
    expect(fast.map((s) => s.dups)).toEqual([0, 0, 1, 2, 3, 3, 0]);
    expect(timer.map((s) => s.signals)).toEqual(timer.map((_, i) => i === 1));
    expect(say(timer[5])).toContain("timer 100% | resend 3 because of timer");
    expect(say(fast[4])).toContain("resend 2 because of dups");
  });

  it("말한 조각까지만 도착해 있다", () => {
    expect(timer.map((s) => s.got.length)).toEqual([0, 0, 2, 3, 4, 4, 5, 5]);
    expect(fast.map((s) => s.got)).toEqual([
      [],
      [1],
      [1, 3],
      [1, 3, 4],
      [1, 3, 4, 5],
      [1, 2, 3, 4, 5],
      [1, 2, 3, 4, 5],
    ]);
  });

  it("중복 ACK 로 보낸 쪽이 타이머로 보낸 쪽보다 일찍 끝난다", () => {
    expect(fast.at(-1)!.t).toBeLessThan(timer.at(-1)!.t);
  });
});
