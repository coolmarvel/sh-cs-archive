import { describe, expect, it } from "vitest";
import {
  DOC_MAC,
  PART_OF,
  STRIP,
  read,
  scenarios,
  type PartsState,
  type ReachState,
} from "./frames";

const [parts, reach] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("MAC 주소 읽기 (NET-005)", () => {
  it("첫 바이트의 맨 아래 두 비트를 읽는다", () => {
    const bits = (mac: string) => [read(mac).group, read(mac).local, read(mac).reach];
    expect(bits(DOC_MAC)).toEqual([0, 0, "one"]);
    expect(bits("02:00:00:00:00:0a")).toEqual([0, 1, "one"]);
    expect(bits("01:00:5e:00:00:fb")).toEqual([1, 0, "some"]);
    expect(bits("33:33:00:00:00:01")).toEqual([1, 1, "some"]);
    expect(bits("ff:ff:ff:ff:ff:ff")).toEqual([1, 1, "all"]);
    expect(read("33:33:00:00:00:01").first).toBe("00110011");
  });

  it("첫 장면은 덩이 셋, 여덟 비트, 48비트 차례로 빠짐없이 본다", () => {
    const states = parts as PartsState[];
    expect(states.map((s) => s.look)).toEqual([
      null,
      "prefix",
      "rest",
      "pool",
      "number",
      "bits",
      "group",
      "local",
      "others",
      "sum",
    ]);
    expect(states.map((s) => s.bits)).toEqual([
      ...Array(5).fill(null),
      ...Array(4).fill("00000000"),
      null,
    ]);
    // 설명하지 않고 지나가는 바이트가 없다
    expect(new Set(PART_OF)).toEqual(new Set(states.at(-1)!.seen));
  });

  it("48비트는 표시 2, 회사 번호 22, 회사가 매긴 번호 24 로 나뉜다", () => {
    const sum = (kind: string) =>
      STRIP.filter((s) => s.kind === kind).reduce((a, s) => a + s.bits, 0);
    expect([sum("flags"), sum("company"), sum("own")]).toEqual([2, 22, 24]);
    // 표시 둘은 첫 바이트의 맨 아래 두 자리다
    expect(STRIP[0].bits + STRIP[1].bits).toBe(8);
  });

  it("둘째 장면은 두 비트의 네 짝을 모두 보이고 받는 수가 1, 1, 2, 4 로 는다", () => {
    const states = reach as ReachState[];
    expect(states.map((s) => `${s.group}${s.local}`)).toEqual(["00", "01", "10", "11"]);
    expect(states.map((s) => s.lit.length)).toEqual([1, 1, 2, 4]);
  });
});
