import { describe as group, expect, it } from "vitest";
import { BFD, HELLO, allowed, missed, scenarios } from "./frames";

const [cable, via, fast] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("끊긴 것을 아는 데 걸리는 시간", () => {
  it("인사 넷(40초) 또는 셋(0.9초)을 놓치면 끊긴 것으로 본다", () => {
    expect([allowed("switch"), allowed("fast")]).toEqual([4, 3]);
    expect([HELLO.limit / 10, BFD.limit / 10]).toEqual([40, 0.9]);
  });

  it("카드가 꺼지면 바로, 아니면 정한 만큼 놓친 뒤에야 길을 바꾼다", () => {
    expect(cable.map((s) => [s.light, s.hop])).toEqual([
      [true, "C"],
      [false, "C"],
      [false, null],
      [false, "B"],
    ]);
    for (const s of [...via, ...fast]) {
      expect(s.light).toBe(true);
      expect(s.hop).toBe(missed(s) >= allowed(s.view) ? "B" : "C");
    }
  });
});
