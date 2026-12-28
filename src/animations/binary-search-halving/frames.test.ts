import { describe as suite, expect, it } from "vitest";
import { SORTED, UNSORTED, scenarios, search } from "./frames";

suite("이진 탐색: 반씩 버리기 (CASE-546)", () => {
  it("62 는 네 칸을 보고 찾고, 남은 후보는 15, 7, 3, 1 로 준다", () => {
    const { at, looks } = search(SORTED, 62);
    expect(at).toBe(12);
    expect(looks.map((l) => l.mid)).toEqual([7, 11, 13, 12]);
    expect(looks.map((l) => l.hi - l.lo + 1)).toEqual([15, 7, 3, 1]);
  });

  it("없는 값 40 도 네 칸을 보고 없다고 답한다", () => {
    const { at, looks } = search(SORTED, 40);
    expect(at).toBeNull();
    expect(looks.map((l) => SORTED[l.mid])).toEqual([34, 58, 45, 39]);
  });

  it("n 칸이면 많아야 floor(log2 n) + 1 칸을 본다", () => {
    for (const n of [1, 2, 3, 7, 8, 15, 16, 100, 1000]) {
      const a = Array.from({ length: n }, (_, i) => i * 2);
      const worst = Math.max(...a.flatMap((x) => [x, x + 1]).map((k) => search(a, k).looks.length));
      expect(worst).toBe(Math.floor(Math.log2(n)) + 1);
    }
  });

  it("뒤섞인 배열에서는 있는 값 3 을 없다고 답한다", () => {
    expect(UNSORTED.indexOf(3)).toBe(5);
    expect(search(UNSORTED, 3).at).toBeNull();
    const frames = scenarios("ko")[2].frames;
    expect(frames[1].state).toMatchObject({ lost: 5, lo: 0, hi: 2 });
    expect(frames.at(-1)!.state).toMatchObject({ answer: -1, lost: 5 });
  });

  it("설명에 적은 버린 칸 수가 맞다", () => {
    const sizes = scenarios("ko")[0].frames.map((f) => f.state.hi - f.state.lo + 1);
    expect(sizes).toEqual([15, 15, 7, 3, 1, 1]);
  });
});
