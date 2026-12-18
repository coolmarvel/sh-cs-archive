import { describe, expect, it } from "vitest";
import { FIRST_ISN, LATE_SEQ, WINDOW, clockIsn, fits, scenarios } from "./frames";

const [same, clock, attack] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const landed = (list: typeof same) => list.flatMap((s) => (s.piece?.landed ? [s.piece] : []));

describe("초기 순서 번호 (NET-001)", () => {
  it("4마이크로초 시계로 1분이면 1,500만이 늘고, 검사는 창 안의 번호만 받는다", () => {
    expect(clockIsn(60) - FIRST_ISN).toBe(15_000_000);
    expect([fits(FIRST_ISN, FIRST_ISN), fits(FIRST_ISN + 1, FIRST_ISN)]).toEqual([false, true]);
    expect(fits(FIRST_ISN + WINDOW + 1, FIRST_ISN)).toBe(false);
  });

  it("같은 번호에서 다시 시작하면 늦은 조각이 섞이고, 시계로 고르면 버려진다", () => {
    expect(landed(same)).toMatchObject([{ seq: LATE_SEQ, accepted: true }]);
    expect(landed(clock)).toMatchObject([{ seq: LATE_SEQ, accepted: false }]);
  });

  it("짐작은 시계만 쓸 때 맞고 비밀 값을 섞으면 빗나간다", () => {
    expect(landed(attack).map((p) => p.accepted)).toEqual([true, false]);
    expect(new Set(landed(attack).map((p) => p.seq)).size).toBe(1);
    expect(attack.map((s) => s.isn)).toEqual([
      null,
      null,
      1_026_000,
      1_026_000,
      10_500_000,
      10_500_000,
      10_500_000,
    ]);
  });
});
