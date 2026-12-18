import { describe, expect, it } from "vitest";
import { describe as say, scenarios } from "./frames";

const [{ frames }] = scenarios("ko");
const states = frames.map((f) => f.state);

describe("Protocol 칸 (NET-004)", () => {
  it("6 은 TCP, 17 은 UDP, 1 은 ICMP 로 간다", () => {
    expect(say(states.at(-1)!)).toBe("6 went to TCP | 17 went to UDP | 1 went to ICMP");
  });

  it("읽기 전에는 무엇이 들었는지 알 수 없고, 한 번에 하나씩 읽고 넘긴다", () => {
    expect(say(states[0])).toBe("unread | unread | unread");
    expect(say(states[1])).toContain("6 TCP, 17 UDP, 1 ICMP");
    expect(states.slice(2, -1).map((s) => s.packets.find((p) => p.id === s.now)?.state)).toEqual([
      "read",
      "delivered",
      "read",
      "delivered",
      "read",
      "delivered",
    ]);
  });
});
