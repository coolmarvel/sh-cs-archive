import { describe as suite, expect, it } from "vitest";
import { entryOf, sumOf, tableOf } from "../hash-table-slots/hash";
import { MANY, SECRETS, SLOTS, WORDS, comparedIn, hashOf, pileCost, scenarios } from "./frames";
import { PRIME, secretHash } from "./secret";

const slotsWith = (secret: number) => WORDS.map((w) => secretHash(w, secret) % SLOTS);
const longest = (slots: readonly number[]) =>
  Math.max(...slots.map((s) => slots.filter((x) => x === s).length));

suite("일부러 만든 충돌 (CASE-574)", () => {
  it("다섯 낱말의 해시는 모두 57 이고, 넣으며 열 번 견준다. 만 개면 49,995,000번", () => {
    expect(WORDS.map(sumOf)).toEqual([57, 57, 57, 57, 57]);
    let sum = 0;
    let table = tableOf([], SLOTS);
    for (const w of WORDS) {
      sum += table[57 % SLOTS].length;
      table = tableOf([...table.flat(), entryOf(w)], SLOTS);
    }
    expect([sum, comparedIn(table), pileCost(MANY)]).toEqual([10, 10, 49_995_000]);
    // 두 배면 거의 네 배
    expect(pileCost(2 * MANY) / pileCost(MANY)).toBeCloseTo(4, 3);
  });

  it("비밀 수 41 이면 다섯 칸으로, 43 이면 네 칸으로 흩어지고 자리는 모두 바뀐다", () => {
    expect(SECRETS.map(slotsWith)).toEqual([
      [0, 3, 1, 6, 7],
      [1, 1, 3, 2, 5],
    ]);
    const [a, b] = SECRETS.map(slotsWith);
    a.forEach((s, i) => expect(s).not.toBe(b[i]));
    expect([longest(a), longest(b)]).toEqual([1, 2]);
  });

  it("비밀 수 1,007가지 가운데 다섯이 한 칸에 모이는 것은 없다", () => {
    const count = [0, 0, 0, 0, 0, 0];
    for (let secret = 2; secret < PRIME; secret++) count[longest(slotsWith(secret))]++;
    expect(count).toEqual([0, 204, 675, 123, 5, 0]);
  });

  it("장면의 표는 저마다의 비밀 수로 다시 셈한 표와 같다", () => {
    for (const s of scenarios("en"))
      for (const { state } of s.frames)
        state.table.forEach((chain, i) =>
          chain.forEach((e) => expect(hashOf(e.key, state.secret) % SLOTS).toBe(i)),
        );
  });
});
