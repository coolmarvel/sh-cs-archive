import { describe, expect, it } from "vitest";
import { Listener, SLOTS, scenarios } from "./frames";

const [wait, flood] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("accept 를 기다리는 줄 (NET-001)", () => {
  it("accept 를 부르기 전에 두 연결이 모두 맺어지고, 먼저 온 A 가 먼저 나간다", () => {
    expect(wait.map((s) => [s.half.join(""), s.ready.join(""), s.app.join("")])).toEqual([
      ["", "", ""],
      ["A", "", ""],
      ["", "A", ""],
      ["", "AB", ""],
      ["", "B", "A"],
      ["", "", "AB"],
    ]);
  });

  it("칸이 다 차면 SYN 은 버려지고, 쿠키를 켜면 칸을 쓰지 않고도 연결된다", () => {
    expect(flood.map((s) => [s.half.length, s.outside?.what ?? null, s.ready.join("")])).toEqual([
      [0, null, ""],
      [SLOTS, null, ""],
      [SLOTS, "dropped", ""],
      [SLOTS, "cookie", ""],
      [SLOTS, null, "A"],
      [SLOTS, null, "A"],
    ]);
  });

  it("쿠키 없는 서버는 적어 두지 않은 ACK 를 받지 않는다", () => {
    expect(new Listener().ack("A", true)).toBe(false);
  });
});
