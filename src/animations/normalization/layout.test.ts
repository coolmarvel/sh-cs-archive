// 정규화 장면 배치 검사 (DB-009, ADR-0008): 두 배치, 두 언어, 모든 단계에서 글자, 칩, 표가 제자리에 들고 겹치지 않는지.
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import { SCENARIOS, normFrames, type SlotId } from "./frames";
import {
  CHIP_H,
  GAP,
  HEAD_H,
  NORM_TEXT,
  ROW_H,
  SWATCH,
  TITLE_H,
  chipW,
  colLefts,
  copiesPlace,
  geometry,
  rowTop,
  textW,
  wrap,
  type Slot,
} from "./layout";

const each = SCENARIOS.flatMap((sc) =>
  [false, true].flatMap((narrow) =>
    LOCALES.map(
      (locale) =>
        [
          `${sc} ${narrow ? "좁게" : "넓게"} ${locale}`,
          {
            sc,
            locale,
            g: geometry(sc, narrow, locale),
            states: normFrames(sc, locale).map((f) => f.state),
          },
        ] as const,
    ),
  ),
);
const right = (b: { x: number; w: number }) => b.x + b.w;
const bottom = (b: { y: number; h: number }) => b.y + b.h;

describe("정규화 장면 배치", () => {
  it.each(each)("%s: 한 일 띠의 글자, 칩, 남은 사본 수가 띠 안에서 겹치지 않는다", (_, c) => {
    const { g } = c;
    for (const s of c.states) {
      const lines = wrap(s.op, g.strip.w - 20, g.opPx);
      expect(lines.length).toBeLessThanOrEqual(g.opLines);
      for (const l of lines) expect(textW(l, g.opPx)).toBeLessThanOrEqual(g.strip.w - 20);
      const end = s.chip
        ? g.strip.x + 10 + chipW(NORM_TEXT[c.locale].chip[s.chip.kind](s.chip.n))
        : g.strip.x + 10;
      expect(end).toBeLessThanOrEqual(right(g.strip) - 8);
      if (s.copies !== null) {
        const p = copiesPlace(g, c.locale, s.copies);
        expect(p.lx - end).toBeGreaterThanOrEqual(12);
        expect(p.vx - (p.lx + textW(NORM_TEXT[c.locale].copiesLeft, 11))).toBeGreaterThanOrEqual(
          GAP - 0.01,
        );
      }
    }
    expect(g.opLines).toBeLessThanOrEqual(2);
    expect(g.chipY + CHIP_H).toBeLessThanOrEqual(bottom(g.strip) - 6);
  });

  it.each(each)("%s: 표의 칸 글자, 머리, 이름과 정규형이 제 칸에 든다", (_, c) => {
    const { g } = c;
    const px = 12;
    for (const s of c.states)
      for (const t of s.tables) {
        const slot = g.slots[t.slot]!;
        expect(slot, t.slot).toBeDefined();
        expect(t.cols.length).toBe(slot.cols.length);
        expect(t.rows.length).toBeLessThanOrEqual(slot.rows);
        t.cols.forEach((col, k) => {
          expect(textW(col, 11) + 4, col).toBeLessThanOrEqual(slot.cols[k]);
          for (const row of t.rows)
            expect(textW(row[k] ?? "NULL", px) + 6).toBeLessThanOrEqual(slot.cols[k]);
        });
        const name = textW(t.name, g.opPx);
        const level = t.level ? textW(t.level, 11) + GAP : 0;
        expect(name + level, t.name).toBeLessThanOrEqual(slot.w);
      }
  });

  it.each(each)("%s: 표 자리는 장면 안에 있고 서로 겹치지 않는다", (_, c) => {
    const { g } = c;
    const slots = Object.entries(g.slots) as [SlotId, Slot][];
    for (const [id, a] of slots) {
      expect(a.x, id).toBeGreaterThanOrEqual(8);
      expect(right(a), id).toBeLessThanOrEqual(g.w - 8);
      expect(a.y).toBeGreaterThanOrEqual(bottom(g.strip) + 4);
      expect(colLefts(a).at(-1)! + a.cols.at(-1)!).toBe(right(a));
      expect(rowTop(a, a.rows)).toBe(bottom(a));
      expect(bottom(a)).toBe(a.y + TITLE_H + HEAD_H + a.rows * ROW_H);
      for (const [other, b] of slots) {
        if (id === other) continue;
        const apart =
          right(a) + GAP <= b.x ||
          right(b) + GAP <= a.x ||
          bottom(a) + GAP <= b.y ||
          bottom(b) + GAP <= a.y;
        expect(apart, `${id} ${other}`).toBe(true);
      }
    }
  });

  it.each(each)("%s: 범례가 표 아래에 있고 장면 밖으로 나가지 않는다", (_, c) => {
    const { g } = c;
    const low = Math.max(...Object.values(g.slots).map((s) => bottom(s)));
    g.legend.forEach((l, i) => {
      const end = l.x + SWATCH + 5 + textW(l.label, 11);
      expect(l.y).toBeGreaterThanOrEqual(low + 8);
      expect(end).toBeLessThanOrEqual(g.w - 8);
      expect(l.y + SWATCH).toBeLessThanOrEqual(g.h - 4);
      const next = g.legend[i + 1];
      if (next && next.y === l.y) expect(next.x - end).toBeGreaterThanOrEqual(10);
    });
    // 범례에 없는 표시가 장면에 나오지 않는다
    const keys = new Set<string>(g.legend.map((l) => l.key));
    for (const s of c.states)
      for (const t of s.tables)
        for (const m of t.marks.flat()) if (m !== "plain") expect(keys.has(m), m).toBe(true);
  });
});
