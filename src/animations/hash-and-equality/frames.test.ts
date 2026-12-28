import { describe as suite, expect, it } from "vitest";
import { entryOf, sumOf } from "../hash-table-slots/hash";
import { MIXED, SLOTS, TWINS, compare, scenarios } from "./frames";

suite("해시와 같음 (CASE-570)", () => {
  it("6번 칸의 셋은 해시가 모두 달라 plum 하나만 글자를 견준다", () => {
    expect(MIXED.map((k) => [sumOf(k), sumOf(k) % SLOTS])).toEqual([
      [22, 6],
      [30, 6],
      [62, 6],
    ]);
    expect(MIXED.map((k) => compare("plum", entryOf(k)))).toEqual(["number", "number", "same"]);
  });

  it("lemon 과 melon 은 해시가 같아도 다른 키다", () => {
    expect(TWINS.map(sumOf)).toEqual([59, 59]);
    expect(TWINS.map((k) => compare("melon", entryOf(k)))).toEqual(["letters", "same"]);
  });

  it("든 채로 figs 로 고친 fig 는 어느 이름으로도 찾지 못한다", () => {
    const edited = { ...entryOf("fig"), key: "figs" };
    expect([sumOf("figs"), sumOf("figs") % SLOTS]).toEqual([41, 1]);
    expect(sumOf("figs") % SLOTS).not.toBe(edited.hash % SLOTS);
    expect(compare("fig", edited)).toBe("letters");
    // 같은 칸이었다고 해도 적어 둔 해시가 달라 지나친다
    expect(compare("figs", edited)).toBe("number");
  });

  it("장면의 견준 결과는 모두 다시 셈한 값과 같다", () => {
    for (const s of scenarios("ko"))
      for (const { state } of s.frames) {
        const chain = state.rows.find((r) => r.slot === state.look)?.chain ?? [];
        state.seen.forEach((v, i) => {
          if (v !== "sum") expect(v).toBe(compare(state.want ?? "", chain[i]));
        });
        if (state.want && state.look !== null) expect(sumOf(state.want) % SLOTS).toBe(state.look);
      }
  });
});
