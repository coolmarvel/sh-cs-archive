import { describe, expect, it } from "vitest";
import { describe as say, scenarios, share, tail } from "./frames";

const [bytes, bits] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("접두사 길이와 넷마스크 (NET-006)", () => {
  it("경계가 바이트마다 옮겨 가면 주소 수는 256배씩 는다", () => {
    expect(say(bytes[2])).toBe("/24 by bytes | mask 255.255.255.0 as decimal | not counted");
    expect(bytes.slice(3).map(say)).toEqual([
      "/24 by bytes | mask 255.255.255.0 as decimal | 256 addresses",
      "/16 by bytes | mask 255.255.0.0 as decimal | 65,536 addresses",
      "/8 by bytes | mask 255.0.0.0 as decimal | 16,777,216 addresses",
      "/32 by bytes | mask 255.255.255.255 as decimal | 1 addresses",
      "/24 by bytes | mask 255.255.255.0 as decimal | 256 addresses",
    ]);
  });

  it("한 비트마다 절반, 되돌리면 두 배", () => {
    expect(bits.map((s) => [s.prefix, tail(s).join(""), share(s)])).toEqual([
      [24, "00000000", 1],
      [25, "10000000", 1 / 2],
      [26, "11000000", 1 / 4],
      [27, "11100000", 1 / 8],
      [30, "11111100", 1 / 64],
      [26, "11000000", 1 / 4],
      [24, "00000000", 1],
    ]);
    expect(say(bits[2])).toBe("/26 by bits | mask 255.255.255.192 as decimal | 64 addresses");
  });
});
