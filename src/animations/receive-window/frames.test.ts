import { describe as group, expect, it } from "vitest";
import { CAPACITY, SEG, describe, scenarios } from "./frames";

group("받는 창 (NET-014)", () => {
  const states = scenarios("ko")[0].frames.map((f) => f.state);

  it("창은 언제나 버퍼의 빈자리이고, ACK 는 다음에 받을 바이트 번호다", () => {
    for (const s of states) {
      expect(s.window).toBe((CAPACITY - s.buffer.length) * SEG);
      expect(s.ack).toBe((s.read + s.buffer.length) * SEG + 1);
    }
    expect(states.map((s) => s.window)).toEqual([4000, 4000, 2000, 3000, 0, 4000, 4000]);
    expect(states.map((s) => s.ack)).toEqual([1, 1, 2001, 2001, 5001, 5001, 5001]);
  });

  it("오른쪽 끝(ACK + 창)은 뒤로 물러나지 않는다 (RFC 9293 SHLD-14)", () => {
    const right = states.map((s) => s.ack + s.window);
    expect(right).toEqual([...right].sort((a, b) => a - b));
  });

  it("도착은 왼쪽 끝을, 읽기는 오른쪽 끝을 움직인다", () => {
    expect(states[2].moved).toBe("left");
    expect(states[3].moved).toBe("right");
    expect(describe(states[4])).toBe(
      "ACK 5001 | window 0 | may send nothing | buffer 1001, 2001, 3001, 4001 | app read 1000 bytes",
    );
  });
});
