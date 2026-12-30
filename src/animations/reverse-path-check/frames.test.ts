import { describe as group, expect, it } from "vitest";
import {
  DEFAULT,
  NOWHERE,
  ONE,
  OWN,
  SERVER,
  SOURCES,
  TRIALS,
  TWO,
  VICTIM,
  passes,
  scenarios,
  wayBack,
} from "./frames";

group("온 길을 거꾸로 따져 보기", () => {
  it("돌아갈 줄은 가장 긴 접두사로 고른다", () => {
    expect(wayBack(ONE, OWN)?.line).toBe("customer");
    expect(wayBack(ONE, VICTIM)?.line).toBe("outside");
    expect(wayBack(ONE, NOWHERE)).toBeUndefined();
    expect(wayBack([DEFAULT, ...ONE], OWN)?.bits).toBe(24);
    expect(wayBack([...ONE, DEFAULT], NOWHERE)?.bits).toBe(0);
  });

  it("셋을 보낸 결과가 실험과 같다", () => {
    const grid = TRIALS.map(({ mode, routes }) =>
      SOURCES.map((source) => passes(mode, routes, source, "customer")),
    );
    expect(grid).toEqual([
      [true, true, true],
      [true, false, false],
      [true, true, false],
      [true, true, true],
    ]);
  });

  it("다른 선으로 온 답은 엄격하면 버리고 느슨하면 들여보낸다", () => {
    expect(passes("strict", TWO, SERVER, "line2")).toBe(false);
    expect(passes("loose", TWO, SERVER, "line2")).toBe(true);
    const verdicts = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state.verdict));
    expect(verdicts[0]).toEqual([null, null, null, null, "drop"]);
    expect(verdicts[1]).toEqual([null, null, "drop", "pass"]);
  });
});
