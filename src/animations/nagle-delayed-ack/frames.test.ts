import { describe as group, expect, it } from "vitest";
import { describe, scenarios, wire } from "./frames";

group("네이글과 지연 ACK (NET-014)", () => {
  const [typing, slow, cure] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

  it("RFC 896 의 예: 첫 글자 하나, 그다음 24자가 패킷 하나", () => {
    expect(typing.at(-1)!.messages.map((m) => m.text)).toEqual(["1자", "ACK", "24자"]);
    expect(wire(Array.from({ length: 25 }, () => 1))).toBe(1025);
    expect(wire([1, 24])).toBe(105);
  });

  it("쓰기 둘은 120 ms, 네이글을 끄거나 한 번에 쓰면 40 ms 다", () => {
    const last = (s: (typeof slow)[number]) => s.messages.at(-1)!.to;
    expect(last(slow.at(-1)!)).toBe(120);
    expect(last(cure[2])).toBe(40);
    expect(last(cure[3])).toBe(40);
  });

  it("본문은 헤더의 ACK 가 온 뒤에야 떠난다", () => {
    const { messages } = slow.at(-1)!;
    const by = (id: string) => messages.find((m) => m.id === id)!;
    expect(by("body").from).toBe(by("ack").to);
    expect(by("ack").from - by("head").to).toBe(40);
    expect(describe(slow[2])).toContain("server waits 20 to 60 ms");
  });
});
