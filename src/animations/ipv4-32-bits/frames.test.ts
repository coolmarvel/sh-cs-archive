import { describe, expect, it } from "vitest";
import { CUT, describe as say, scenarios, sumOf, weight } from "./frames";

const [{ frames }] = scenarios("ko");
const states = frames.map((f) => f.state);

describe("주소를 비트로 펼치기 (NET-006)", () => {
  it("펼친 비트와 이어 읽은 수", () => {
    expect(say(states[0])).toBe("192.168.0.10 | -.-.-.- | four bytes");
    expect(say(states[1])).toBe("192.168.0.10 | 11000000.-.-.- | four bytes");
    expect(say(states[6])).toBe(
      "192.168.0.10 | 11000000.10101000.00000000.00001010 | one number 3232235530",
    );
    expect(say(states[10])).toContain("network 192.168.1 host 30");
    expect(say(states.at(-1)!)).toContain("network 192.168.0 host 10");
  });

  it("네 바이트를 모두 더해 보인다", () => {
    expect(states.flatMap((s) => (s.summed === null ? [] : [sumOf(s.ip, s.summed)]))).toEqual([
      "128 + 64",
      "128 + 32 + 8",
      "0",
      "8 + 2",
    ]);
  });

  it("여덟 칸의 값은 128 부터 1 까지", () => {
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(weight)).toEqual([128, 64, 32, 16, 8, 4, 2, 1]);
  });

  it("먼저 호스트 쪽만, 다음에 네트워크 쪽만 바뀐다", () => {
    const [host, net] = states.filter((s) => s.changed.length > 0);
    expect(host.changed).toEqual([27, 29]);
    expect(host.changed.every((i) => i >= CUT)).toBe(true);
    expect(net.changed).toEqual([23]);
    expect(net.changed.every((i) => i < CUT)).toBe(true);
  });
});
