// 페이지 교체 장면 배치 검사 (OS-016, ADR-0008): 두 배치, 두 언어, 모든 시나리오와 단계에서 글자와 칩이 제자리에 드는지.
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import { SCENARIOS, replacementFrames } from "./frames";
import {
  CELL_H,
  PR_SCENE_TEXT,
  chipW,
  chipXs,
  countFields,
  countPlaces,
  geometry,
  refLabel,
  slotValue,
  slotValueEnd,
  textW,
  wrap,
} from "./layout";

const cases = SCENARIOS.flatMap((sc) =>
  [false, true].flatMap((narrow) =>
    LOCALES.map((locale) => ({
      sc,
      narrow,
      locale,
      states: replacementFrames(sc, locale).map((f) => f.state),
      g: geometry(sc, narrow, locale),
    })),
  ),
);
const each = cases.map((c) => [`${c.sc} ${c.narrow ? "좁게" : "넓게"} ${c.locale}`, c] as const);

describe("페이지 교체 장면 배치", () => {
  it.each(each)("%s: 참조열 칸, 순번, F 와 H 칩이 상자 안에 든다", (_, c) => {
    const { g } = c;
    const n = c.states[0].refs.length;
    expect(g.cellX(0)).toBeGreaterThanOrEqual(g.refs.x + 4);
    expect(g.cellX(n - 1) + g.cellW).toBeLessThanOrEqual(g.refs.x + g.refs.w - 4);
    if (!g.narrow)
      expect(g.refLabel.x + textW(PR_SCENE_TEXT[c.locale].refs, 11)).toBeLessThan(g.cellX(0) - 4);
    for (const r of c.states[0].refs)
      expect(textW(refLabel(r), 13) + 4).toBeLessThanOrEqual(g.cellW);
    expect(textW(String(n), 11)).toBeLessThan(g.cellW);
    expect(Math.max(chipW("F"), chipW("H"))).toBeLessThanOrEqual(g.cellW);
    expect(g.markY + 20).toBeLessThanOrEqual(g.refs.y + g.refs.h - 2);
    expect(g.cellY + CELL_H).toBeLessThan(g.markY);
  });

  it.each(each)("%s: 프레임 줄의 바늘, 번호, 페이지, 정책 값, 칩이 서로 닿지 않는다", (_, c) => {
    const { g } = c;
    const t = PR_SCENE_TEXT[c.locale];
    const chips = chipXs(g, c.locale);
    const n = c.states[0].slots.length;
    expect(g.col.hand + chipW(t.hand)).toBeLessThan(g.col.name - 4);
    expect(g.col.name + textW(g.narrow ? String(n - 1) : t.frame(n - 1), 11)).toBeLessThan(
      g.col.page - 4,
    );
    expect(g.col.page + g.pageW).toBeLessThan(g.col.value - 4);
    expect(g.col.value + 2 * g.bitW + 6).toBeLessThan(chips.evict - 6);
    expect(chips.writeBack + chipW(t.writeBack)).toBeLessThanOrEqual(g.w - 12);
    for (const s of c.states)
      for (const slot of s.slots) {
        const v = slotValue(s, slot, c.locale);
        if (v) expect(slotValueEnd(g, v)).toBeLessThan(chips.evict - 6);
      }
    // 줄 수가 프레임 수와 같고 규칙이 상자 안
    expect(g.rowY(n - 1) + 32).toBeLessThanOrEqual(g.ruleY - 8);
    for (const line of g.ruleLines)
      expect(10 + textW(line, 11)).toBeLessThanOrEqual(g.frames.w - 10);
    expect(g.ruleY + (g.ruleLines.length - 1) * 16 + 4).toBeLessThanOrEqual(
      g.frames.y + g.frames.h,
    );
  });

  it.each(each)("%s: 누적 수와 범례가 띠 안에서 겹치지 않는다", (_, c) => {
    const { g } = c;
    const legend = textW(PR_SCENE_TEXT[c.locale].legend, 11);
    for (const s of c.states) {
      const places = countPlaces(countFields(s, c.locale), g);
      const end = places[places.length - 1].end;
      if (g.narrow) {
        expect(end).toBeLessThanOrEqual(g.counts.x + g.counts.w - 12);
        expect(g.counts.x + 12 + legend).toBeLessThanOrEqual(g.counts.x + g.counts.w - 12);
      } else expect(end + 16).toBeLessThan(g.counts.x + g.counts.w - 12 - legend);
    }
  });

  it("높이는 시나리오와 언어로만 정해지고 장면 폭은 640, 400", () => {
    for (const c of cases) {
      expect(c.g.w).toBe(c.narrow ? 400 : 640);
      expect(geometry(c.sc, c.narrow, c.locale).h).toBe(c.g.h);
    }
  });

  it("wrap 은 낱말을 자르지 않고 폭 안으로 접는다", () => {
    const lines = wrap("aaaa bbbb cccc", textW("aaaa bbbb", 11));
    expect(lines).toEqual(["aaaa bbbb", "cccc"]);
    expect(wrap("", 100)).toEqual([]);
  });
});
