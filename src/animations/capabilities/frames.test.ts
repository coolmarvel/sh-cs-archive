import { describe as group, expect, it } from "vitest";
import { COUNT, DOCKER, mask, scenarios } from "./frames";

group("capabilities", () => {
  it("CapEff 의 값이 잰 것과 같다", () => {
    expect(mask([])).toBe("0000000000000000");
    expect(mask([10])).toBe("0000000000000400");
    expect(mask(DOCKER)).toBe("00000000a80425fb");
    expect(mask(Array.from({ length: COUNT }, (_, i) => i))).toBe("000001ffffffffff");
  });
  it("필요한 조각이 켜져 있을 때만 된다", () => {
    const seen = scenarios("ko").map(({ frames }) =>
      frames.map(({ state }) => [state.on.length, state.ok]),
    );
    expect(seen).toEqual([
      [
        [0, null],
        [0, false],
        [41, true],
        [1, true],
      ],
      [
        [1, true],
        [1, false],
        [0, false],
        [0, false],
      ],
      [
        [14, null],
        [14, false],
        [14, false],
        [13, false],
      ],
    ]);
  });
});
