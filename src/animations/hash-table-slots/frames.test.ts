import { describe as suite, expect, it } from "vitest";
import { COUNTS, KEYS, SLOTS, scenarios } from "./frames";
import { emptyTable, entryOf, find, lettersOf, put, slotOf, sumOf, tableOf } from "./hash";

suite("해시 테이블 (CASE-567)", () => {
  it("글자 번호를 더하고 8 로 나눈 나머지가 칸 번호다", () => {
    expect(lettersOf("fig")).toEqual([6, 9, 7]);
    expect(KEYS.map((k) => [k, sumOf(k), slotOf(sumOf(k), SLOTS)])).toEqual([
      ["fig", 22, 6],
      ["kiwi", 52, 4],
      ["pear", 40, 0],
    ]);
    expect([sumOf("lime"), slotOf(sumOf("lime"), SLOTS)]).toEqual([39, 7]);
    expect(KEYS.map((k) => COUNTS[k])).toEqual([3, 5, 2]);
  });

  it("넣은 키는 한 번 견주어 찾고, 없는 lime 은 빈 칸 하나로 안다", () => {
    const table = tableOf(
      KEYS.map((k) => entryOf(k)),
      SLOTS,
    );
    for (const k of KEYS)
      expect(find(table, k)).toEqual({ slot: slotOf(sumOf(k), 8), found: true, seen: 1 });
    expect(find(table, "lime")).toEqual({ slot: 7, found: false, seen: 0 });
  });

  it("장면의 계산과 들여다본 칸이 실제 셈과 같다", () => {
    for (const s of scenarios("ko"))
      for (const { state } of s.frames) {
        if (state.key && state.look !== null) expect(state.look).toBe(sumOf(state.key) % SLOTS);
        if (state.result === "found") expect(state.table[state.look ?? -1]).toHaveLength(1);
        if (state.result === "none") expect(state.table[state.look ?? -1]).toHaveLength(0);
      }
  });

  it("무엇을 넣어도 같은 키는 넣은 자리에서 다시 찾는다", () => {
    let table = emptyTable(SLOTS);
    const words = ["apple", "banana", "cherry", "date", "grape", "lemon", "mango", "olive"];
    for (const w of words) table = put(table, entryOf(w));
    for (const w of words) {
      const hit = find(table, w);
      expect(hit.found).toBe(true);
      expect(table[hit.slot][hit.seen - 1].key).toBe(w);
    }
  });
});
