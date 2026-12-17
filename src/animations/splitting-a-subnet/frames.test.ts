import { describe, expect, it } from "vitest";
import { describe as say, first, last, lost, nameOf, scenarios } from "./frames";

const [{ frames }] = scenarios("ko");
const states = frames.map((f) => f.state);

describe("서브넷 나누기 (NET-006)", () => {
  it("/24 -> /25 둘 -> /26 넷, 빌린 비트와 범위", () => {
    const [, halves, quarters] = states.at(-1)!.levels;
    expect(halves.map((p) => [p.bits, nameOf(p), first(p), last(p)])).toEqual([
      ["0", "192.0.2.0/25", ".0", ".127"],
      ["1", "192.0.2.128/25", ".128", ".255"],
    ]);
    expect(quarters.map((p) => [p.bits, nameOf(p), first(p), last(p)])).toEqual([
      ["00", "192.0.2.0/26", ".0", ".63"],
      ["01", "192.0.2.64/26", ".64", ".127"],
      ["10", "192.0.2.128/26", ".128", ".191"],
      ["11", "192.0.2.192/26", ".192", ".255"],
    ]);
  });

  it("조각마다 둘씩 빠지므로 넷으로 나누면 여덟을 못 쓴다", () => {
    expect(lost(states.at(-1)!.levels[2])).toBe(8);
    expect(say(states[5])).toContain("62 usable each | 8 lost");
    expect(say(states.at(-1)!)).toContain("248 usable in all, 254 before the split");
    expect(say(states[2])).toContain("128 addresses each");
  });
});
