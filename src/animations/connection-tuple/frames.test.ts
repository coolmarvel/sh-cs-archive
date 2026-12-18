import { describe, expect, it } from "vitest";
import { PC1, PC2, match, receiver, scenarios, type Sock } from "./frames";

const states = scenarios("ko")[0].frames.map((f) => f.state);
const socks: Sock[] = [...states[0].socks];

describe("연결을 가르는 네 값 (NET-013)", () => {
  it("도착 값으로는 못 고르고, 출발 주소와 포트로 하나가 남는다", () => {
    const seg = { n: 1, from: { addr: PC1, port: 50001 }, syn: false };
    expect(match(socks, seg, "dst").map((s) => s.id)).toEqual(["A", "B", "C"]);
    expect(match(socks, seg, "addr").map((s) => s.id)).toEqual(["A", "B"]);
    expect(match(socks, seg, "port").map((s) => s.id)).toEqual(["B"]);
  });

  it("포트가 같아도 주소가 다르면 다른 연결이다", () => {
    expect(receiver(socks, { n: 2, from: { addr: PC2, port: 50000 }, syn: false })?.id).toBe("C");
    expect(receiver(socks, { n: 2, from: { addr: PC1, port: 50000 }, syn: false })?.id).toBe("A");
  });

  it("맞는 연결이 없으면 연결 요청만 듣는 소켓이 받는다", () => {
    const from = { addr: PC2, port: 50001 };
    expect(receiver(socks, { n: 3, from, syn: true })?.id).toBe("L");
    expect(receiver(socks, { n: 3, from, syn: false })).toBeNull();
  });

  it("장면이 고른 소켓은 B, C, 듣는 소켓, 새 D 의 차례다", () => {
    expect(states.map((s) => s.got).filter(Boolean)).toEqual(["B", "C", "L", "D"]);
    const pairs = states
      .at(-1)!
      .socks.flatMap((k) => (k.peer ? [`${k.peer.addr}:${k.peer.port}`] : []));
    expect(new Set(pairs).size).toBe(4);
  });
});
