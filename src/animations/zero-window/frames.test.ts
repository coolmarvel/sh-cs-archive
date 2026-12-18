import { describe as group, expect, it } from "vitest";
import { RECV_MAX, SEND_MAX, describe, free, scenarios } from "./frames";

group("창 0 과 창 탐색 (NET-014)", () => {
  const [zero, lost] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

  it("버퍼는 크기를 넘지 않고, 받는 쪽이 알리는 창은 그때의 빈자리다", () => {
    for (const s of [...zero, ...lost]) {
      expect(s.send).toBeLessThanOrEqual(SEND_MAX);
      expect(s.recv).toBeLessThanOrEqual(RECV_MAX);
      if (s.message?.text === "window") expect(s.message.window).toBe(free(s));
    }
  });

  it("보내는 버퍼가 꽉 차면 write 가 멈춘다", () => {
    for (const s of [...zero, ...lost]) if (s.send === SEND_MAX) expect(s.writing).toBe(false);
  });

  it("탐색을 보내는 동안에만 persist 타이머가 돌고, 두 번째 기다림은 두 배다", () => {
    expect(zero.map((s) => s.timer)).toEqual([null, null, null, 0.25, 0.25, 0.5, null, null]);
    expect(zero[4].message?.text).toBe("probe");
  });

  it("알림을 잃으면 들은 창과 진짜 빈자리가 어긋나고, 탐색의 답이 맞춘다", () => {
    expect([lost[3].known, free(lost[3])]).toEqual([0, 4]);
    expect([lost[5].known, free(lost[5])]).toEqual([4, 4]);
    expect(describe(lost[2])).toContain("window 4 lost");
  });
});
