import { describe, expect, it } from "vitest";
import { MERGES, scenarios } from "./frames";

const states = scenarios("ko")[0].frames.map((f) => f.state);

describe("TCP/IP 4계층과 OSI (NET-002)", () => {
  it("일곱 층은 빠지거나 겹치지 않고 넷 가운데 하나에 든다", () => {
    expect(MERGES.flatMap((m) => m.from)).toEqual([7, 6, 5, 4, 3, 2, 1]);
    expect(MERGES.map((m) => [m.id, m.from.length])).toEqual([
      ["app", 3],
      ["transport", 1],
      ["internet", 1],
      ["link", 2],
    ]);
  });

  it("위에서부터 하나씩 합쳐지고 마지막에는 넷이 모두 남는다", () => {
    expect(states.map((s) => s.now)).toEqual([null, "app", "transport", "internet", "link", null]);
    expect(states.at(-1)).toEqual({
      done: ["app", "transport", "internet", "link"],
      now: null,
      called: [7, 4],
    });
  });
});
