import { describe as suite, expect, it } from "vitest";
import { entryOf, slotOf, sumOf, tableOf } from "../hash-table-slots/hash";
import { FILL, FOUR, SEVENTH, SIX, halfway, scenarios, split } from "./frames";

suite("칸 늘리기 (CASE-571)", () => {
  it("여섯이 꽉 찬 선이고, 두 배로 늘리면 제자리이거나 여덟 칸 뒤다", () => {
    expect(8 * FILL).toBe(SIX.length);
    expect(SIX.map((k) => [sumOf(k) % 8, sumOf(k) % 16])).toEqual([
      [0, 8],
      [3, 11],
      [4, 4],
      [6, 6],
      [6, 14],
      [7, 7],
    ]);
    expect(sumOf(SEVENTH) % 16).toBe(1);
  });

  it("칸 수를 두 배로 늘리면 어떤 해시든 제자리 아니면 옛 칸 수만큼 뒤로 간다", () => {
    for (const slots of [1, 4, 8, 1000])
      for (let h = 0; h < 5000; h++)
        expect([slotOf(h, slots), slotOf(h, slots) + slots]).toContain(slotOf(h, slots * 2));
    // 두 배가 아니면 아무 데로나 간다
    expect(slotOf(40, 12)).toBe(4);
  });

  it("다 옮긴 표는 처음부터 열여섯 칸에 넣은 표와 같다", () => {
    expect(halfway(SIX, SIX, 8)).toEqual(
      tableOf(
        SIX.map((k) => entryOf(k)),
        16,
      ),
    );
    const last = scenarios("ko")[0].frames.at(-1)?.state.table ?? [];
    expect(Math.max(...last.map((c) => c.length))).toBe(1);
    expect(last.flat()).toHaveLength(7);
  });

  it("조금씩 옮기는 동안 모든 키는 옛 표와 새 표 가운데 꼭 한 곳에 있다", () => {
    expect(FOUR.map((k) => sumOf(k) % 4)).toEqual([0, 1, 2, 3]);
    for (let done = 0; done <= 4; done++) {
      const { old, next } = split(FOUR, ["pear"], 4, done);
      const all = [...old.flat(), ...next.flat()].map((e) => e.key).sort();
      expect(all).toEqual(["cherry", "fig", "kiwi", "lemon", "pear"]);
      next.forEach((chain, i) => chain.forEach((e) => expect(e.hash % 8).toBe(i)));
      // 옛 칸 번호가 옮긴 수보다 작으면 새 표에, 아니면 옛 표에 있다
      for (const k of FOUR) expect(old.flat().some((e) => e.key === k)).toBe(sumOf(k) % 4 >= done);
    }
  });
});
