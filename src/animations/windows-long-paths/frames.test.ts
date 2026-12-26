import { describe as suite, expect, it } from "vitest";
import {
  LIMIT,
  LONG,
  PLACES,
  counted,
  opens,
  scenarios,
  type LengthState,
  type SwitchState,
} from "./frames";

suite("긴 경로와 260자 한도 (CASE-513)", () => {
  const [deeper, switches] = scenarios("ko");

  it("안쪽은 그대로인데 놓은 곳이 깊어지면 한도를 넘는다", () => {
    expect(deeper.frames.map((f) => counted((f.state as LengthState).place))).toEqual([
      238, 258, 263, 263, 236,
    ]);
    expect(deeper.frames.map((f) => opens(f.state))).toEqual([true, true, false, false, true]);
  });

  it("끝 표시까지 세므로 보이는 글자는 259개까지다", () => {
    const place = "C:\\";
    expect(counted(place, 259 - place.length)).toBe(LIMIT);
    expect(counted(place, 260 - place.length)).toBe(LIMIT + 1);
  });

  it("스위치는 둘 다 켜져야 하고, 앞머리를 붙이면 스위치가 필요 없다", () => {
    expect(LONG).toBeGreaterThan(LIMIT);
    const rows = switches.frames.map((f) => f.state as SwitchState);
    expect(rows.map((s) => [s.computer, s.program, s.prefix, opens(s)])).toEqual([
      [false, false, false, false],
      [true, false, false, false],
      [false, true, false, false],
      [true, true, false, true],
      [false, false, true, true],
    ]);
  });

  it("보기로 든 자리의 길이", () => {
    expect(Object.values(PLACES).map((p) => p.length)).toEqual([7, 27, 32, 5]);
  });
});
