import { describe, expect, it } from "vitest";
import { DEVICES, opens, scenarios } from "./frames";

const states = scenarios("ko")[0].frames.map((f) => f.state);
const at = (kind: string) => states.filter((s) => s.at !== null && DEVICES[s.at].kind === kind);

describe("장비는 몇 계층까지 보나 (NET-002)", () => {
  it("허브 1, 스위치 2, 라우터 3, L4 장비 4계층까지 연다", () => {
    expect(opens(1)).toEqual([]);
    expect(opens(2)).toEqual(["ETH", "FCS"]);
    expect(opens(3)).toEqual(["ETH", "IP", "FCS"]);
    expect(opens(4)).toEqual(["ETH", "IP", "TCP", "FCS"]);
    for (const d of DEVICES)
      for (const s of at(d.kind)) expect(s.open, d.kind).toEqual(opens(d.layer));
  });

  it("프레임과 TTL 은 라우터에서만 바뀐다", () => {
    expect(at("switch").map((s) => [s.frameNo, s.ttl])).toEqual([[1, 64]]);
    expect(at("router").map((s) => [s.frameNo, s.ttl])).toEqual([
      [1, 64],
      [2, 63],
    ]);
    expect(at("balancer").map((s) => [s.frameNo, s.ttl])).toEqual([[2, 63]]);
  });

  it("데이터를 여는 장비는 없다", () => {
    expect(states.every((s) => !s.open.includes("DATA"))).toBe(true);
    expect(states.at(-1)!.hot).toEqual(["DATA"]);
  });
});
