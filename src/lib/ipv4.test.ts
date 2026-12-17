import { describe, expect, it } from "vitest";
import {
  bitsOf,
  broadcastOf,
  dotted,
  lastByteBits,
  maskOf,
  networkOf,
  sizeOf,
  toInt,
} from "./ipv4";

describe("IPv4 계산 (NET-006)", () => {
  it("점 십진수와 32비트 수를 오간다", () => {
    expect(toInt("192.168.0.10")).toBe(3232235530);
    expect(dotted(3232235530)).toBe("192.168.0.10");
    expect(toInt("255.255.255.255")).toBe(2 ** 32 - 1);
    expect(bitsOf(toInt("192.168.0.10")).join("")).toBe("11000000101010000000000000001010");
    expect(lastByteBits(toInt("10.20.30.77")).join("")).toBe("01001101");
  });

  it("길이마다 넷마스크와 주소 수", () => {
    const table: [number, string, number][] = [
      [0, "0.0.0.0", 4294967296],
      [8, "255.0.0.0", 16777216],
      [16, "255.255.0.0", 65536],
      [20, "255.255.240.0", 4096],
      [24, "255.255.255.0", 256],
      [26, "255.255.255.192", 64],
      [30, "255.255.255.252", 4],
      [31, "255.255.255.254", 2],
      [32, "255.255.255.255", 1],
    ];
    for (const [prefix, mask, size] of table) {
      expect(dotted(maskOf(prefix)), `/${prefix}`).toBe(mask);
      expect(sizeOf(prefix), `/${prefix}`).toBe(size);
    }
  });

  it("네트워크 주소와 브로드캐스트 주소", () => {
    const table: [string, number, string, string][] = [
      ["10.20.30.77", 26, "10.20.30.64", "10.20.30.127"],
      ["172.16.200.9", 20, "172.16.192.0", "172.16.207.255"],
      ["192.168.5.130", 25, "192.168.5.128", "192.168.5.255"],
      ["172.16.0.0", 12, "172.16.0.0", "172.31.255.255"],
      ["198.51.100.6", 31, "198.51.100.6", "198.51.100.7"],
      ["198.51.100.6", 30, "198.51.100.4", "198.51.100.7"],
    ];
    for (const [ip, prefix, net, end] of table) {
      expect(dotted(networkOf(toInt(ip), prefix)), ip).toBe(net);
      expect(dotted(broadcastOf(toInt(ip), prefix)), ip).toBe(end);
    }
  });
});
