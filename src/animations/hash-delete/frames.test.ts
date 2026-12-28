import { describe as suite, expect, it } from "vitest";
import { entryOf, sumOf } from "../hash-table-slots/hash";
import {
  GONE,
  add,
  flatOf,
  indexOf,
  isEntry,
  look,
  mark,
  pullBack,
  wipe,
} from "../open-addressing/flat";
import { KEYS, SLOTS, scenarios } from "./frames";

const full = flatOf(KEYS, SLOTS);

suite("열린 주소법에서 지우기 (CASE-573)", () => {
  it("그냥 비우면 든 lime 을 없다고 답한다", () => {
    const wiped = wipe(full, "plum");
    expect(look(wiped, "lime")).toEqual({ path: [7], found: false });
    expect(indexOf(wiped, "lime")).toBe(1);
  });

  it("표시를 남기면 찾고, 새 키 olive 는 표시가 있던 칸을 다시 쓴다", () => {
    const marked = mark(full, "plum");
    expect(look(marked, "lime")).toEqual({ path: [7, 0, 1], found: true });
    expect(sumOf("olive") % SLOTS).toBe(7);
    expect(look(marked, "olive").path).toEqual([7, 0, 1, 2]);
    expect(indexOf(add(marked, entryOf("olive")), "olive")).toBe(7);
  });

  it("표시가 쌓이면 키가 둘뿐인 표에서도 없는 키를 찾는 데 다섯 칸을 본다", () => {
    const worn = scenarios("ko")[1].frames.at(-1)?.state.flat ?? [];
    expect(worn.filter(isEntry)).toHaveLength(2);
    expect(worn.filter((c) => c === GONE)).toHaveLength(3);
    expect(look(worn, "plum")).toEqual({ path: [6, 7, 0, 1, 2], found: false });
  });

  it("당겨 메우면 pear 는 남고 lime 이 7번으로 온다. 그 뒤로 모두 찾는다", () => {
    const steps = pullBack(full, "plum");
    expect(steps.map((s) => [s.at, s.home, s.moved, s.hole])).toEqual([
      [0, 0, false, 7],
      [1, 7, true, 7],
    ]);
    const after = steps.at(-1)?.after ?? [];
    for (const k of KEYS) expect(look(after, k).found).toBe(k !== "plum");
    expect(after.some((c) => c === GONE)).toBe(false);
    // pear 까지 당겼다면 찾지 못한다
    const wrong = wipe(full, "plum").map((c, i, all) => (i === 7 ? all[0] : i === 0 ? null : c));
    expect(look(wrong, "pear").found).toBe(false);
  });
});
