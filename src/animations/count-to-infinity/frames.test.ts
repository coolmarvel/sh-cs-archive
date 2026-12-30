import { describe as group, expect, it } from "vitest";
import { FAR } from "../distance-vector/frames";
import { CELLS, circles, describe, scenarios } from "./frames";

const [pair, split, ring] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("무한까지 세기", () => {
  it("두 대는 번갈아 1씩 더해 16 까지 간다", () => {
    const last = pair[pair.length - 1];
    expect(last.log.map((e) => `${e.by}${e.hops}`).join(" ")).toBe(
      "B3 A4 B5 A6 B7 A8 B9 A10 B11 A12 B13 A14 B15 A16",
    );
    expect(last.log).toHaveLength(CELLS);
    expect([last.rows.A?.hops, last.rows.B?.hops]).toEqual([FAR, FAR]);
  });

  it("나뉜 지평선을 지키면 세지 않는다", () => {
    expect(split.every((s) => s.log.length === 0 && !circles(s.rows, "A"))).toBe(true);
    expect(split[3].rows.A?.hops).toBeLessThan(FAR);
    expect(split[4].rows.A?.hops).toBe(FAR);
  });

  it("셋이 도는 고리는 나뉜 지평선을 지켜도 16 까지 간다", () => {
    const last = ring[ring.length - 1];
    expect(last.log.map((e) => `${e.by}${e.hops}`).join(" ")).toBe(
      "C3 B4 A5 C6 B7 A8 C9 B10 A11 C12 B13 A14 C15 B16",
    );
    expect(last.log).toHaveLength(CELLS);
    expect(Object.values(last.rows).every((r) => r.hops === FAR)).toBe(true);
    // 배운 길을 가르쳐 준 이웃에게 되돌려 말한 적이 없다
    ring.forEach((s, i) => {
      const before = ring[i - 1];
      for (const w of s.words)
        if (before && !w.lost && before.rows[w.from]?.via)
          expect(before.rows[w.from]?.via).not.toBe(w.to);
    });
  });

  it("맴돈다고 그린 단계에서는 다음 홉을 따라가면 정말로 제자리로 돌아온다", () => {
    for (const s of [...pair, ...split, ...ring])
      if (s.loop) expect(circles(s.rows, "A")).toBe(true);
    expect(circles(pair[0].rows, "A")).toBe(false);
    expect(describe(pair[3])).toContain("loop");
  });
});
