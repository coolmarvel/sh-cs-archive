import { describe, expect, it } from "vitest";
import { DOORS, FLOORS, RANGES, floorOf, scenarios, sizeOf } from "./frames";

const states = scenarios("ko")[0].frames.map((f) => f.state);

describe("포트 번호와 세 범위 (NET-013)", () => {
  it("세 범위는 빈틈 없이 이어지고, 더하면 16비트의 65,536개다", () => {
    expect(RANGES.system.from).toBe(0);
    expect(RANGES.user.from).toBe(RANGES.system.to + 1);
    expect(RANGES.dynamic.from).toBe(RANGES.user.to + 1);
    expect(FLOORS.map(sizeOf)).toEqual([1024, 48128, 16384]);
    expect(FLOORS.reduce((a, id) => a + sizeOf(id), 0)).toBe(2 ** 16);
  });

  it("경계의 번호가 제 층에 들어간다", () => {
    expect([0, 1023, 1024, 49151, 49152, 65535].map(floorOf)).toEqual([
      "system",
      "system",
      "user",
      "user",
      "dynamic",
      "dynamic",
    ]);
  });

  it("층마다 문이 셋이고, 이름이 없는 문은 동적 포트뿐이다", () => {
    for (const id of FLOORS) expect(DOORS.filter((d) => floorOf(d.port) === id)).toHaveLength(3);
    expect(DOORS.every((d) => (d.service === null) === (floorOf(d.port) === "dynamic"))).toBe(true);
  });

  it("빌린 번호는 동적 포트이고, 마지막에는 돌려준다", () => {
    expect(floorOf(states.find((s) => s.borrowed)!.borrowed!)).toBe("dynamic");
    expect(states.at(-1)).toMatchObject({ borrowed: null, sum: true });
  });
});
