import { describe as suite, expect, it } from "vitest";
import { entryOf, find, sumOf, tableOf } from "../hash-table-slots/hash";
import { DRAWN, FIRST, PILE, SIX, SLOTS, noHit, scenarios } from "./frames";

suite("충돌과 사슬 (CASE-568)", () => {
  it("plum 은 fig 와 같은 6번 칸이고, 사슬에서 두 번째로 찾는다", () => {
    expect([sumOf("fig") % SLOTS, sumOf("plum"), sumOf("plum") % SLOTS]).toEqual([6, 62, 6]);
    const table = tableOf(
      [...FIRST, "plum"].map((k) => entryOf(k)),
      SLOTS,
    );
    expect(find(table, "plum")).toEqual({ slot: 6, found: true, seen: 2 });
  });

  it("여덟 칸에 넷이면 안 부딪힐 가능성이 41%, 생일은 23명, 백만 칸이면 1,178개에 절반이 된다", () => {
    expect([1, 2, 3, 4, 5].map((n) => Math.round(noHit(n, 8) * 100))).toEqual([
      100, 88, 66, 41, 21,
    ]);
    expect([noHit(22, 365) > 0.5, noHit(23, 365) < 0.5]).toEqual([true, true]);
    expect([noHit(1177, 1e6) > 0.5, noHit(1178, 1e6) < 0.5]).toEqual([true, true]);
  });

  it("장면에 나오는 가능성은 든 키의 수로 센 값이고, 다섯째만 부딪힌다", () => {
    const [, odds] = scenarios("ko");
    odds.frames.forEach(({ state }, i) => {
      expect(state.odds).toBeCloseTo(noHit(i + 1, SLOTS), 12);
      expect(state.table.flat()).toHaveLength(i + 1);
      expect(Math.max(...state.table.map((c) => c.length))).toBe(i === 4 ? 2 : 1);
    });
    expect(DRAWN.map((k) => sumOf(k) % SLOTS)).toEqual([5, 2, 7, 0, 2]);
  });

  it("여섯 키는 저마다 다른 칸이고, 한 칸에 몰면 마지막은 여섯 번 견준다", () => {
    expect(new Set(SIX.map((k) => sumOf(k) % SLOTS)).size).toBe(6);
    const pile = tableOf(
      SIX.map((k) => entryOf(k, PILE)),
      SLOTS,
    );
    expect(find(pile, "fig", PILE)).toEqual({ slot: 3, found: true, seen: 6 });
  });
});
