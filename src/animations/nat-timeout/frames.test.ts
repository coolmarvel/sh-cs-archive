import { describe, expect, it } from "vitest";
import { Entry, KEEPALIVE, LIMIT, scenarios } from "./frames";

const [quiet, alive] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("NAT 표의 수명 (NET-008)", () => {
  it("쉬는 연결: 남은 시간이 줄고, 지나가면 차고, 124분을 쉬면 지워진다", () => {
    expect(quiet.map((s) => s.left)).toEqual([124, 64, 124, 4, 0, 0, 0]);
    expect(quiet.at(-1)).toMatchObject({ alive: false, packet: null });
    expect(quiet.at(-2)).toMatchObject({
      alive: false,
      packet: { from: "server", delivered: false },
    });
  });

  it("킵얼라이브: 기본 2시간마다 보내면 하한 2시간 4분 안에 들어 줄이 남는다", () => {
    expect(KEEPALIVE).toBeLessThan(LIMIT);
    expect(alive.map((s) => s.left)).toEqual([124, 64, 4, 124, 124, 4, 124]);
    expect(alive.every((s) => s.alive)).toBe(true);
    expect(alive.at(-1)?.packet).toMatchObject({ from: "server", delivered: true });
  });

  it("지워진 줄은 패킷이 와도 되살아나지 않는다", () => {
    const line = new Entry(LIMIT);
    line.idle(LIMIT);
    expect(line.pass()).toBe(false);
    expect(line.left).toBe(0);
  });
});
