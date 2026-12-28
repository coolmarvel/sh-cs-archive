import { describe as suite, expect, it } from "vitest";
import { entryOf, sumOf } from "../hash-table-slots/hash";
import {
  add,
  ahead,
  emptyFlat,
  flatOf,
  indexOf,
  isEntry,
  look,
  mark,
  pullBack,
  runAt,
  wipe,
  type Flat,
} from "./flat";
import { SLOTS, START, scenarios } from "./frames";

const FIVE = [...START, "plum", "lime"];

suite("열린 주소법 (CASE-572)", () => {
  it("plum 은 두 번, lime 은 세 번 보고 자리를 찾는다", () => {
    const start = flatOf(START, SLOTS);
    expect(look(start, "plum").path).toEqual([6, 7]);
    const two = add(start, entryOf("plum"));
    expect(look(two, "lime").path).toEqual([7, 0, 1]);
    const full = add(two, entryOf("lime"));
    expect(["pear", "lime", "kiwi", "fig", "plum"].map((k) => indexOf(full, k))).toEqual([
      0, 1, 4, 6, 7,
    ]);
  });

  it("없는 grape 는 빈 2번 칸에서 멈춘다", () => {
    expect(sumOf("grape") % SLOTS).toBe(7);
    expect(look(flatOf(FIVE, SLOTS), "grape")).toEqual({ path: [7, 0, 1, 2], found: false });
  });

  it("네 칸이 붙어 있으면 여덟 가운데 다섯이 2번으로 간다", () => {
    const full = flatOf(FIVE, SLOTS);
    expect([runAt(full, 6), runAt(full, 1), runAt(full, 4), runAt(full, 2)]).toEqual([4, 4, 1, 0]);
    const ends = Array.from({ length: SLOTS }, (_, h) => look(full, "?", h).path.at(-1));
    expect(ends).toEqual([2, 2, 2, 3, 5, 5, 2, 2]);
    expect(ends.filter((e) => e === 2)).toHaveLength(5);
    expect(sumOf("mango") % SLOTS).toBe(2);
    expect(runAt(add(full, entryOf("mango")), 2)).toBe(5);
  });

  it("장면의 들여다본 칸은 실제로 찾아간 길의 앞부분이다", () => {
    for (const s of scenarios("ko"))
      for (const { state } of s.frames)
        if (state.key && state.path.length > 0) {
          expect(state.path[0]).toBe(sumOf(state.key) % SLOTS);
          state.path.forEach((p, i) => expect(p).toBe((state.path[0] + i) % SLOTS));
        }
  });

  it("넣기, 표시 남기고 지우기, 당겨 지우기를 섞어도 든 키는 모두 찾고 없는 키는 찾지 못한다", () => {
    const words = Array.from(
      { length: 40 },
      (_, i) => `k${String.fromCharCode(97 + (i % 26))}${String.fromCharCode(97 + ((i * 7) % 26))}`,
    );
    const hash = (w: string) => sumOf(w.slice(1));
    let seed = 3;
    const next = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
    for (const way of [mark, (f: Flat, k: string) => pullBack(f, k).at(-1)?.after ?? wipe(f, k)]) {
      let flat = emptyFlat(16);
      const inside = new Set<string>();
      for (let step = 0; step < 4000; step++) {
        const w = words[next(words.length)];
        if (inside.has(w)) {
          flat = way(flat, w);
          inside.delete(w);
        } else if (inside.size < 11 && look(flat, w, hash(w)).path.some((i) => !isEntry(flat[i]))) {
          flat = add(flat, entryOf(w, hash(w)));
          inside.add(w);
        }
        // expect 는 느려서 32만 번 부르면 바쁜 PC 에서 제한 시간을 넘는다. 어긋난 열쇠를 모아 한 번만 견준다
        expect(words.filter((x) => look(flat, x, hash(x)).found !== inside.has(x))).toEqual([]);
      }
    }
  });

  it("끝 다음은 0번으로 센다", () => {
    expect([ahead(6, 7, 8), ahead(7, 0, 8), ahead(7, 1, 8), ahead(2, 2, 8)]).toEqual([1, 1, 2, 0]);
  });
});
