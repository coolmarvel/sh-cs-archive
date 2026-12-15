// 해시 테이블 장면 배치 검사 (DSA-006, ADR-0008): 두 배치, 두 언어, 모든 시나리오와 단계에서 글자가 칸과 상자 안에 드는지.
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import { SCENARIOS, hashFrames, type HashState } from "./frames";
import {
  CELL_H,
  HASH_SCENE_TEXT,
  LABEL_H,
  NODE_H,
  NODE_PITCH,
  TREE_LEVELS,
  TREE_PITCH,
  binChip,
  busyBin,
  calcLines,
  calcPlaces,
  cellPlace,
  chipW,
  geometry,
  nodeText,
  regionHeading,
  regionTable,
  textW,
} from "./layout";

const cases = SCENARIOS.flatMap((sc) =>
  [false, true].flatMap((narrow) =>
    LOCALES.map((locale) => {
      const states: HashState[] = hashFrames(sc, locale).map((f) => f.state);
      return { sc, narrow, locale, states, g: geometry(sc, narrow, states) };
    }),
  ),
);
const name = (c: (typeof cases)[number]) => `${c.sc} ${c.narrow ? "좁게" : "넓게"} ${c.locale}`;

describe("해시 테이블 장면 배치", () => {
  it.each(cases.map((c) => [name(c), c] as const))("%s: 칸 배열이 장면 폭 안에 든다", (_, c) => {
    const { g } = c;
    expect(g.x0).toBeGreaterThanOrEqual(8);
    expect(g.x0 + g.cols * g.pitch - 2).toBeLessThanOrEqual(g.w - 8);
    // 칸 번호 글자(두 자리)가 칸 폭에 든다
    expect(textW("63", 11)).toBeLessThan(g.cellW);
  });

  it.each(cases.map((c) => [name(c), c] as const))(
    "%s: 셈 띠의 글자가 띠 안에서 겹치지 않는다",
    (_, c) => {
      const { g } = c;
      for (const s of c.states) {
        const lines = calcLines(s, c.locale, g.narrow);
        expect(lines.length).toBe(g.calcLines);
        for (const line of lines) {
          const { opEnd, places } = calcPlaces(line, g);
          let end = line.op ? opEnd : 0;
          for (const p of places) {
            expect(p.lx).toBeGreaterThan(end + 4);
            end = p.end;
          }
          expect(end).toBeLessThanOrEqual(g.calc.x + g.calc.w - 8);
        }
      }
    },
  );

  it.each(cases.map((c) => [name(c), c] as const))(
    "%s: 배열 이름과 resize() 칩이 한 줄에 든다",
    (_, c) => {
      const { g } = c;
      for (const s of c.states)
        for (const r of g.regions) {
          const w = textW(regionHeading(r.id, r.cap, s, c.locale), 11) + 10 + chipW("resize()");
          expect(g.x0 + w).toBeLessThanOrEqual(g.w - 8);
        }
    },
  );

  it.each(cases.filter((c) => c.sc !== "treeify").map((c) => [name(c), c] as const))(
    "%s: 매단 사슬의 노드 글자가 칩에 들고, 사슬이 다음 줄에 닿지 않는다",
    (_, c) => {
      const { g } = c;
      for (const s of c.states)
        for (const r of g.regions) {
          const t = regionTable(r.id, s);
          if (!t) continue;
          for (const b of t.bins) {
            const { row } = cellPlace(g, r, b.index);
            const ri = r.rows.indexOf(row);
            const bottom =
              row.y + LABEL_H + CELL_H + 4 + b.nodes.length * NODE_PITCH - (NODE_PITCH - NODE_H);
            const next = r.rows[ri + 1]?.y ?? Infinity;
            expect(bottom).toBeLessThan(next);
            for (const n of b.nodes)
              expect(textW(nodeText(n), 11) + 2).toBeLessThanOrEqual(g.cellW);
          }
        }
    },
  );

  it.each(cases.filter((c) => c.sc === "treeify").map((c) => [name(c), c] as const))(
    "%s: 칸 상자의 사슬과 트리가 상자 안에 들고 노드끼리 겹치지 않는다",
    (_, c) => {
      const { g } = c;
      const box = g.bin!;
      const t = HASH_SCENE_TEXT[c.locale];
      for (const s of c.states) {
        const bin = busyBin(s)!;
        expect(bin).not.toBeNull();
        expect(8 + textW(t.bin(bin.index, bin.tree, bin.nodes.length), 11)).toBeLessThanOrEqual(
          box.w - 8,
        );
        const chip = binChip(g, bin.tree);
        expect(chip.sx).toBeGreaterThanOrEqual(box.x + 4);
        expect(chip.sx + chip.cols * chip.pitch - (chip.pitch - chip.w)).toBeLessThanOrEqual(
          box.x + box.w - 4,
        );
        const seen = new Set<string>();
        bin.nodes.forEach((n, k) => {
          const label = g.narrow && bin.tree ? n.value : n.key;
          expect(textW(label, g.narrow ? 11 : 12) + 4).toBeLessThanOrEqual(chip.w);
          const col = n.tree ? n.tree.order : k % chip.cols;
          const level = n.tree ? n.tree.depth : Math.floor(k / chip.cols);
          expect(col).toBeLessThan(chip.cols);
          expect(level).toBeLessThan(TREE_LEVELS);
          const at = `${col},${level}`;
          expect(seen.has(at)).toBe(false);
          seen.add(at);
          // 노드 아래가 상자 안 (좁은 배치는 맨 아래 한 줄 설명을 남긴다)
          const bottom = chip.y0 + level * TREE_PITCH + NODE_H;
          expect(bottom).toBeLessThanOrEqual(box.y + box.h - (g.narrow ? 22 : 4));
        });
        if (g.narrow && bin.tree) {
          const longest = Math.max(
            textW(t.legendIdle, 11),
            ...bin.nodes.map((n) => textW(t.legend(n.value, n.key), 11)),
          );
          expect(8 + longest).toBeLessThanOrEqual(box.w - 8);
        }
      }
    },
  );

  it("시나리오마다 배치가 단계와 무관하게 정해진다 (단계를 넘겨도 장면 높이가 같다)", () => {
    for (const c of cases)
      expect(geometry(c.sc, c.narrow, c.states.slice(0, 1)).h).toBeLessThanOrEqual(c.g.h);
    const put = cases.find((c) => c.sc === "put" && !c.narrow)!;
    expect(put.g.regions).toHaveLength(1);
    const resize = cases.find((c) => c.sc === "resize" && c.narrow)!;
    // 좁은 배치: 옛 16칸은 8칸씩 두 줄, 새 32칸은 네 줄 (j 와 j + 16 이 두 줄 차이)
    expect(resize.g.regions.map((r) => r.rows.length)).toEqual([2, 4]);
  });
});
