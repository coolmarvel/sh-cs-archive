import { describe, expect, it } from "vitest";
import { firstByteBits, scenarios } from "./frames";

const [tcp, udp] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const names = (states: typeof tcp) =>
  states.map((s) => s.rings.map((r) => `${r.layer}${r.name}`).join(" "));

describe("PDU 이름 (NET-002)", () => {
  it("TCP: 세그먼트 안에서 바깥으로 패킷, 프레임이 감싼다", () => {
    expect(names(tcp).slice(0, 4)).toEqual([
      "",
      "4세그먼트",
      "4세그먼트 3패킷",
      "4세그먼트 3패킷 2프레임",
    ]);
    expect(tcp[3].parts).toEqual(["ETH", "IP", "TCP", "DATA", "FCS"]);
  });

  it("1계층에서는 H = 0x48 의 비트 01001000 을 보인다", () => {
    expect(firstByteBits("Hello")).toBe("01001000");
    expect(tcp.find((s) => s.now === 1)!.bits).toBe("01001000");
  });

  it("UDP: 4계층은 데이터그램, 3계층은 패킷으로도 데이터그램으로도 불린다", () => {
    expect(names(udp)).toEqual([
      "",
      "4데이터그램",
      "4데이터그램 3패킷",
      "4데이터그램 3데이터그램",
      "4데이터그램 3패킷 2프레임",
    ]);
    expect(udp.at(-1)!.parts).toContain("UDP");
  });
});
