import { describe, expect, it } from "vitest";
import { PROTOS, scenarios, type Proto } from "./frames";

const states = scenarios("ko")[0].frames.map((f) => f.state);

describe("https 주소 하나를 여는 동안 쌓이는 프로토콜 (NET-002)", () => {
  it("이름을 먼저 풀고, TCP, TLS, HTTP 차례로 쌓는다", () => {
    expect(states.map((s) => s.now.join(" "))).toEqual([
      "",
      "udp dns",
      "tcp",
      "tls",
      "http",
      "mime",
      "",
    ]);
  });

  it("아무것도 공중에 뜨지 않는다: 놓일 때 바로 아래 계층이 이미 차 있다", () => {
    const has = (stack: readonly Proto[], tower: string, layer: number) =>
      stack.some((id) => {
        if (id === "mime") return false;
        const p = PROTOS[id];
        return (p.tower === tower || p.tower === "base") && p.from <= layer && layer <= p.to;
      });
    for (const s of states)
      for (const id of s.stack) {
        if (id === "mime" || id === "eth") continue;
        expect(has(s.stack, PROTOS[id].tower, PROTOS[id].from - 1), id).toBe(true);
      }
  });

  it("TLS 는 5, 6계층에 걸치고 DNS 는 5 ~ 7계층을 혼자 맡는다", () => {
    expect([PROTOS.tls.from, PROTOS.tls.to]).toEqual([5, 6]);
    expect([PROTOS.dns.from, PROTOS.dns.to]).toEqual([5, 7]);
  });
});
