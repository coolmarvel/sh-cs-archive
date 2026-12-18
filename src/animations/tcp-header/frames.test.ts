import { describe, expect, it } from "vitest";
import { TCP, UDP, describe as say, isShared, scenarios, size } from "./frames";

const steps = scenarios("ko")[0].frames.map((f) => f.state);

describe("TCP 헤더 (NET-003)", () => {
  it("칸을 더하면 UDP 는 8, TCP 는 20바이트다", () => {
    expect([size(UDP), size(TCP)]).toEqual([8, 20]);
    expect(size(steps.at(-1)!.cells)).toBe(20);
  });

  it("줄마다 4바이트를 빈틈없이 채운다", () => {
    for (let row = 0; row < 5; row++) {
      const cells = TCP.filter((c) => c.row === row);
      let at = 0;
      for (const c of cells) {
        expect(c.col).toBe(at);
        at += c.bytes;
      }
      expect(at, `줄 ${row}`).toBe(4);
    }
  });

  it("새 칸 14바이트가 들어오고 길이 2바이트가 빠져 12바이트가 는다", () => {
    const added = size(TCP.filter((c) => !isShared(c.id)));
    expect(added).toBe(14);
    expect(size(TCP) - size(UDP)).toBe(added - 2);
    expect(say(steps.at(-1)!)).toContain("new fields 14 bytes, length field gone");
  });
});
