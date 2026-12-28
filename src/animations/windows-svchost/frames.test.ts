import { describe as suite, expect, it } from "vitest";
import {
  LETTERS,
  fallen,
  listed,
  processes,
  scenarios,
  type GroupState,
  type LoadState,
} from "./frames";

suite("svchost (CASE-537)", () => {
  const [load, group] = scenarios("ko");

  it("껍데기가 먼저 뜨고 그 안에 DLL 을 실은 뒤에야 서비스가 돈다", () => {
    const rows = load.frames.map((f) => f.state as LoadState);
    expect(rows.map((s) => [s.host, s.loaded])).toEqual([
      [false, false],
      [true, false],
      [true, true],
      [true, true],
      [true, true],
    ]);
    expect(rows.map((s) => s.reads)).toEqual([null, "ImagePath", "ServiceDll", null, null]);
    expect(rows.map(listed)).toEqual([
      [],
      [null],
      ["Dnscache"],
      ["Dnscache"],
      ["Dnscache", "Dhcp", "EventLog"],
    ]);
  });

  it("묶으면 함께 죽고, 나누면 잘못한 것만 죽는 대신 프로세스가 늘어난다", () => {
    const rows = group.frames.map((f) => f.state as GroupState);
    expect(rows.map((s) => s.dead)).toEqual([[], [...LETTERS], [], ["C"]]);
    expect(rows.map((s) => processes(s.split, s.crash))).toEqual([1, 0, 4, 3]);
    expect(fallen(true, null)).toEqual([]);
  });
});
