import { describe as group, expect, it } from "vitest";
import { K, cubic, describe, pipe, reno, scenarios } from "./frames";

group("CUBIC 과 BBR (NET-014)", () => {
  it("CUBIC 은 700 에서 시작해 9.1초에 1000 으로 돌아온다 (RFC 9438 4.2절)", () => {
    expect(cubic(0)).toBeCloseTo(700, 6);
    expect(K).toBeCloseTo(9.0856, 3);
    expect(Math.round(cubic(4))).toBe(947);
    expect(Math.round(cubic(8))).toBe(999);
    expect(Math.round(cubic(16))).toBe(1132);
  });

  it("Reno 는 1초에 10, 1000 까지 50초다", () => {
    expect(reno(8)).toBe(580);
    expect(reno(50)).toBe(1000);
  });

  it("길이 차면 속도는 그대로이고 왕복만 는다. 아홉째는 버려진다", () => {
    expect(pipe(2)).toMatchObject({ rate: 20, rtt: 0.1 });
    expect(pipe(4)).toMatchObject({ rate: 40, rtt: 0.1 });
    expect(pipe(8)).toMatchObject({ rate: 40, rtt: 0.2, dropped: 0 });
    expect(pipe(9)).toMatchObject({ inflight: 8, dropped: 1 });
    expect(describe(scenarios("ko")[1].frames[2].state)).toContain("queue 4 of 4");
  });
});
