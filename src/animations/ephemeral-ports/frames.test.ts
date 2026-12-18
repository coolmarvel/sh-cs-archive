import { describe, expect, it } from "vitest";
import { Client, REAL_RANGE, TIME_WAIT_SECONDS, scenarios } from "./frames";

const states = scenarios("ko")[0].frames.map((f) => f.state);

describe("임시 포트와 고갈 (NET-013)", () => {
  it("같은 서버로는 범위만큼만 연결할 수 있고, 다른 서버로는 같은 번호를 다시 쓴다", () => {
    const pc = new Client();
    expect([1, 2, 3, 4, 5].map(() => pc.connect(1))).toEqual([40002, 40000, 40001, 40003, null]);
    expect(pc.connect(2)).toBe(40002);
  });

  it("짝수 번호를 먼저 쓴다", () => {
    expect(states[1].now?.port).toBe(40002);
    expect(states[2].now?.port).toBe(40000);
  });

  it("먼저 닫은 쪽의 번호는 TIME-WAIT 가 끝나야 다시 쓴다", () => {
    const pc = new Client();
    for (let i = 0; i < 4; i++) pc.connect(1);
    pc.close(40002, 1);
    expect(pc.connect(1)).toBeNull();
    pc.expire();
    expect(pc.connect(1)).toBe(40002);
  });

  it("실제 범위는 28,232개이고 60초로 나누면 470 이다", () => {
    const size = REAL_RANGE.to - REAL_RANGE.from + 1;
    expect(size).toBe(28232);
    expect(Math.floor(size / TIME_WAIT_SECONDS)).toBe(470);
    expect(scenarios("ko")[0].frames.at(-1)!.caption).toContain("470번");
  });
});
