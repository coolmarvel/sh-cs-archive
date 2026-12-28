import { describe as suite, expect, it } from "vitest";
import { SLOTS, emptyRing, inOrder, nextOf, put, scenarios, take, type Ring } from "./frames";

suite("원형 버퍼 (CASE-545)", () => {
  const [round, full] = scenarios("ko");

  it("꺼내도 남은 값은 제자리이고 번호만 움직인다", () => {
    const rows = round.frames.map((f) => f.state);
    expect(rows.map((s) => [s.front, s.back])).toEqual([
      [0, 4],
      [1, 4],
      [2, 4],
      [2, 0],
      [2, 1],
    ]);
    expect(rows[1].cells.slice(1, 4)).toEqual(rows[0].cells.slice(1, 4));
    expect(rows[4].cells).toEqual(["G", null, "C", "D", "E", "F"]);
    expect(inOrder(rows[4])).toEqual(["C", "D", "E", "F", "G"]);
    expect(round.frames[4].caption).toContain(inOrder(rows[4]).join(" "));
  });

  it("비었을 때도 가득 찼을 때도 앞과 뒤의 번호가 같다", () => {
    const [none, all, counted, spare] = full.frames.map((f) => f.state);
    expect([none.count, all.count, counted.count, spare.count]).toEqual([0, SLOTS, SLOTS, 5]);
    expect(none.front).toBe(none.back);
    expect(all.front).toBe(all.back);
    // 한 칸을 비워 두면 가득 찬 때 뒤의 다음이 앞이 된다
    expect(nextOf(spare.back)).toBe(spare.front);
    expect(spare.cells[spare.spare!]).toBeNull();
  });

  it("마지막 칸의 다음은 0번이고, 0번에서 물리면 마지막 칸이다 (본문의 표)", () => {
    expect([2, 4, 5].map((i) => nextOf(i))).toEqual([3, 5, 0]);
    expect((0 - 1 + SLOTS) % SLOTS).toBe(SLOTS - 1);
  });

  it("오래 넣고 꺼내도 먼저 넣은 것이 먼저 나온다", () => {
    let ring: Ring = emptyRing();
    const want: string[] = [];
    for (let n = 0; n < 1000; n++) {
      if (n % 3 !== 2) {
        const next = put(ring, `x${n}`);
        expect(next === null).toBe(want.length === SLOTS);
        if (next) {
          ring = next;
          want.push(`x${n}`);
        }
      } else {
        const got = take(ring)!;
        ring = got.ring;
        expect(got.item).toBe(want.shift());
      }
    }
    expect(take(emptyRing())).toBeNull();
  });
});
