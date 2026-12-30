import { describe as group, expect, it } from "vitest";
import { BATCH, FILES, LIMIT, RUNS, describe, fits, scenarios, size } from "./frames";

group("인자가 너무 길 때", () => {
  it("이름 20만 개는 자리의 두 배를 넘는다", () => {
    expect(size(FILES)).toBe(4_600_000);
    expect(size(FILES)).toBeGreaterThan(LIMIT * 2);
    expect(fits(1000)).toBe(true);
    expect(fits(FILES)).toBe(false);
  });

  it("xargs 는 7,709개씩 26번에 나눈다", () => {
    expect([BATCH, RUNS]).toEqual([7709, 26]);
    expect(FILES - BATCH * (RUNS - 1)).toBe(7275);
  });

  it("환경이 자리를 먹은 만큼 건넬 이름이 준다", () => {
    // 재어 본 값: 환경이 비면 91,179개, 1,000,000바이트면 47,701개까지. 하나만 더해도 넘친다
    expect([fits(91_179), fits(91_180)]).toEqual([true, false]);
    expect(fits(91_179, 1_000_000)).toBe(false);
    expect([fits(47_701, 1_000_000), fits(47_702, 1_000_000)]).toEqual([true, false]);
  });

  it("장면에서 넘친 단계에만 거절이 있다", () => {
    for (const { frames } of scenarios("en"))
      for (const { state } of frames)
        if (state.end?.ok === false) expect(fits(state.names, state.env)).toBe(false);
    expect(describe(scenarios("en")[1].frames[3].state)).toBe(
      "find . -name '*.txt' -print0 | xargs -0 rm | 181875 of 2097152 bytes | 26 runs, 200000 removed | rm started 26 times",
    );
  });
});
