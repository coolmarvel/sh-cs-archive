import { describe, expect, it } from "vitest";
import { GUESTS, Server, scenarios } from "./frames";

const states = scenarios("ko")[0].frames.map((f) => f.state);

describe("듣는 소켓과 연결 소켓 (NET-013)", () => {
  it("accept 할 때마다 연결 소켓이 하나 늘고, 듣는 소켓은 그대로 fd 3 이다", () => {
    expect(states.map((s) => s.sockets.length)).toEqual([0, 0, 1, 1, 2, 3, 3, 3, 3, 2]);
    expect(states.every((s) => s.sockets.every((k) => k.fd !== 3))).toBe(true);
  });

  it("연결 소켓의 번호는 온 차례대로 4, 5, 6 이다", () => {
    expect(states[5].sockets).toEqual(GUESTS.map((guest, i) => ({ guest, fd: 4 + i })));
  });

  it("먼저 온 손님이 먼저 나오고, 기다리는 손님이 없으면 꺼낼 것이 없다", () => {
    const server = new Server();
    server.connect("B");
    server.connect("A");
    expect([server.accept(), server.accept()]).toEqual(["B", "A"]);
    expect(() => server.accept()).toThrow();
  });

  it("A 를 닫아도 B 와 C 의 소켓은 남는다", () => {
    expect(states.at(-1)!.sockets.map((k) => k.guest)).toEqual(["B", "C"]);
  });
});
