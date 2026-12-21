// 리눅스 실시간 정책 장면의 값 (OS-018, CASE-249).
import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const [fifo, rr, higher] = scenarios("ko");

describe("실시간 정책 장면", () => {
  it("FIFO: 1 초 동안 X 950 ms, Y 0, N 50 ms", () => {
    expect(fifo.frames.at(-1)!.state.cpu.map((c) => c * 50)).toEqual([950, 0, 50]);
    expect(fifo.frames[2].state.server).toBe(true);
    expect(fifo.frames[2].state.preempted).toBe(0);
  });
  it("RR: X 500 ms, Y 450 ms, N 50 ms, 1 초에 Y 가 돈다", () => {
    const end = rr.frames.at(-1)!.state;
    expect(end.cpu.map((c) => c * 50)).toEqual([500, 450, 50]);
    expect(end.tasks[end.running!].name).toBe("Y");
  });
  it("더 높은 우선순위: Z 는 300 ~ 500 ms, X 750 ms, N 50 ms", () => {
    const end = higher.frames.at(-1)!.state;
    expect(end.cpu.map((c) => c * 50)).toEqual([750, 200, 50]);
    expect(higher.frames[1].state.preempted).toBe(0);
    expect(end.done).toEqual([1]);
  });
});
