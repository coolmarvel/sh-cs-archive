import { describe as suite, expect, it } from "vitest";
import {
  BASE,
  NEIGHBOR,
  VALUES,
  WANTED,
  WORDS,
  WRITTEN,
  addressOf,
  inRange,
  scenarios,
  type CellState,
  type WordState,
} from "./frames";

suite("배열: 번호로 계산하는 자리 (CASE-539)", () => {
  const [find, over, words] = scenarios("ko");
  const cells = (i: number, s = find) => s.frames[i].state as CellState;

  it("주소는 시작에 번호와 칸 크기를 곱한 값을 더한 것이고, 0번은 시작 주소 그대로다", () => {
    expect(addressOf(0)).toBe(BASE);
    expect(VALUES.map((_, i) => addressOf(i))).toEqual([
      1000, 1004, 1008, 1012, 1016, 1020, 1024, 1028,
    ]);
    expect(cells(3)).toMatchObject({ index: 5, computed: true, read: true });
    expect(find.frames[3].caption).toContain(String(VALUES[5]));
    expect(cells(4)).toMatchObject({ index: 7, read: true });
  });

  it("범위를 넘은 번호도 주소는 나오고, 검사가 없으면 배열 밖의 값이 바뀐다", () => {
    const rows = over.frames.map((f) => f.state as CellState);
    expect(rows.every((s) => !inRange(s.index!, VALUES.length))).toBe(true);
    expect(rows.map((s) => s.neighbor)).toEqual([NEIGHBOR, NEIGHBOR, WRITTEN, NEIGHBOR]);
    expect(rows.map((s) => s.refused)).toEqual([false, false, false, true]);
    expect([-1, 0, 7, 8].map((i) => inRange(i, VALUES.length))).toEqual([false, true, true, false]);
  });

  it("칸에는 크기가 같은 주소가 들고, 낱말끼리는 겹치지 않게 놓여 있다", () => {
    expect(words.frames.map((f) => (f.state as WordState).step)).toEqual([
      "glued",
      "apart",
      "cell",
      "follow",
    ]);
    expect(WORDS[WANTED].word).toBe("plum");
    const sorted = [...WORDS].sort((a, b) => a.at - b.at);
    for (const [i, w] of sorted.slice(0, -1).entries())
      expect(w.at + w.word.length).toBeLessThanOrEqual(sorted[i + 1].at);
  });
});
