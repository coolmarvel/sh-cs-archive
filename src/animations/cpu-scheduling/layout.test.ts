// CPU 스케줄링 장면 배치 검사 (OS-018, ADR-0008): 두 배치, 두 언어, 모든 정책과 단계에서 글자와 칩이 제자리에 드는지.
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import { PROCS, SCENARIOS, schedFrames, type Mark } from "./frames";
import {
  BAR_H,
  CHIP_H,
  CS_SCENE_TEXT,
  GAP,
  NAME_W,
  ROW_H,
  RULE_LINE,
  avgFields,
  avgPlaces,
  chipW,
  geometry,
  markPlaces,
  quantumPlace,
  queuePlaces,
  rowValues,
  textW,
  wrap,
} from "./layout";

const cases = SCENARIOS.flatMap((sc) =>
  [false, true].flatMap((narrow) =>
    LOCALES.map((locale) => ({
      sc,
      narrow,
      locale,
      states: schedFrames(sc, locale).map((f) => f.state),
      g: geometry(sc, narrow, locale),
    })),
  ),
);
const each = cases.map((c) => [`${c.sc} ${c.narrow ? "좁게" : "넓게"} ${c.locale}`, c] as const);
const right = (b: { x: number; w: number }) => b.x + b.w;
const bottom = (b: { y: number; h: number }) => b.y + b.h;

describe("CPU 스케줄링 장면 배치", () => {
  it.each(each)("%s: 간트 칸, 토막 이름, 눈금이 상자 안에 들고 서로 닿지 않는다", (_, c) => {
    const { g } = c;
    const t = CS_SCENE_TEXT[c.locale];
    expect(g.total).toBe(12);
    expect(g.cellX(0) - (g.labelX + textW(t.cpu, 11))).toBeGreaterThanOrEqual(GAP);
    expect(g.cellX(g.total) + textW(String(g.total), 11) / 2).toBeLessThanOrEqual(
      right(g.gantt) - 6,
    );
    for (const p of PROCS) expect(textW(p.name, 13) + 6).toBeLessThanOrEqual(g.cellW);
    for (let k = 0; k < g.total; k++)
      expect(
        g.cellW - textW(String(k), 11) / 2 - textW(String(k + 1), 11) / 2,
      ).toBeGreaterThanOrEqual(4);
    expect(g.barY + BAR_H).toBeLessThanOrEqual(g.rulerY - 10);
    expect(g.rulerY + 3).toBeLessThanOrEqual(bottom(g.gantt) - 2);
    // 좁은 배치는 줄을 왼쪽에서 시작한다
    if (g.narrow) expect(g.cellX(0)).toBeLessThanOrEqual(56);
  });

  it.each(each)(
    "%s: 실행 중 칩, 퀀텀, 준비 큐 칩이 이름표와 GAP 이상 떨어지고 상자 안에 든다",
    (_, c) => {
      const { g } = c;
      const t = CS_SCENE_TEXT[c.locale];
      for (const label of [t.running, t.queue])
        expect(g.chipX - (g.labelX + textW(label, 11))).toBeGreaterThanOrEqual(GAP);
      expect(g.runY + CHIP_H).toBeLessThan(g.queueY - 4);
      expect(g.queueY + CHIP_H).toBeLessThanOrEqual(bottom(g.ready) - 4);
      expect(g.chipX + textW(t.empty, 11)).toBeLessThan(right(g.ready) - 8);
      for (const s of c.states) {
        const qs = queuePlaces(s, g);
        if (qs.length) expect(qs[qs.length - 1].end).toBeLessThanOrEqual(right(g.ready) - 8);
        const q = quantumPlace(s, g, c.locale);
        if (q) {
          expect(q.lx).toBeGreaterThanOrEqual(g.chipX + chipW(s.procs[s.running!].name) + 8);
          expect(q.vx - (q.lx + textW(q.label, 11))).toBeGreaterThanOrEqual(GAP);
          expect(q.end).toBeLessThanOrEqual(right(g.ready) - 8);
        }
      }
    },
  );

  it.each(each)("%s: 표 머리, 숫자, 사건 칩, 규칙이 겹치지 않고 상자 안에 든다", (_, c) => {
    const { g } = c;
    const t = CS_SCENE_TEXT[c.locale];
    const spans = t.cols.map((col, k) => {
      const w = textW(col, 11);
      return [g.numX[k] - w / 2, g.numX[k] + w / 2] as const;
    });
    expect(spans[0][0]).toBeGreaterThanOrEqual(g.labelX + NAME_W + 4);
    for (let k = 1; k < spans.length; k++)
      expect(spans[k][0] - spans[k - 1][1]).toBeGreaterThanOrEqual(4);
    expect(spans[spans.length - 1][1]).toBeLessThanOrEqual(g.markX - 4);
    const px = g.narrow ? 11 : 12;
    for (const s of c.states)
      s.procs.forEach((_, i) => {
        const vals = rowValues(s, i);
        vals.forEach((v, k) => {
          const half = textW(v, px) / 2 + 3;
          if (k > 0) expect(g.numX[k] - half).toBeGreaterThan(g.numX[k - 1] + 3);
          expect(g.numX[k] + half).toBeLessThan(g.markX);
        });
        const ms = markPlaces(s.rows[i].marks, g, c.locale);
        if (ms.length) expect(ms[ms.length - 1].end).toBeLessThanOrEqual(right(g.table) - 6);
      });
    // 한 줄에 올 수 있는 칩 가운데 가장 긴 짝(도착 + 끝, 밀려남 하나)도 든다
    for (const marks of [["arrived", "done"], ["preempted"]] as Mark[][]) {
      const ms = markPlaces(marks, g, c.locale);
      expect(ms[ms.length - 1].end).toBeLessThanOrEqual(right(g.table) - 6);
    }
    expect(g.rowY(0)).toBeGreaterThanOrEqual(g.headY + 6);
    expect(g.rowY(PROCS.length - 1) + ROW_H).toBeLessThanOrEqual(g.ruleY - 10);
    for (const line of g.ruleLines)
      expect(g.labelX + textW(line, 11)).toBeLessThanOrEqual(right(g.table) - 8);
    expect(g.ruleY + (g.ruleLines.length - 1) * RULE_LINE + 4).toBeLessThanOrEqual(bottom(g.table));
    expect(g.ruleLines).toEqual(wrap(t.rule[c.sc], g.table.w - 20));
  });

  it.each(each)("%s: 평균 띠의 이름과 값이 GAP 이상 떨어지고 띠 안에서 겹치지 않는다", (_, c) => {
    const { g } = c;
    for (const s of c.states) {
      const fields = avgFields(s, c.locale);
      const places = avgPlaces(fields, g);
      places.forEach((p, i) => {
        expect(p.vx - (p.lx + textW(fields[i].label, 11))).toBeGreaterThanOrEqual(GAP);
        expect(p.end).toBeLessThanOrEqual(right(g.strip) - 8);
        expect(p.y + 4).toBeLessThanOrEqual(bottom(g.strip));
        expect(p.y - 12).toBeGreaterThanOrEqual(g.strip.y);
        const nextP = places[i + 1];
        if (nextP && nextP.y === p.y) expect(nextP.lx - p.end).toBeGreaterThanOrEqual(12);
      });
      // 이름 자리는 단계마다 같다 (값이 "-" 에서 숫자로 바뀌어도 뒤 칸이 움직이지 않는다)
      const first = avgPlaces(avgFields(c.states[0], c.locale), g).map((p) => p.lx);
      expect(places.map((p) => p.lx)).toEqual(first);
    }
    expect(
      avgPlaces(avgFields(c.states[0], c.locale), g)
        .map((p) => p.y)
        .filter((y, i, a) => a.indexOf(y) === i),
    ).toHaveLength(g.stripLines);
  });

  it.each(each)("%s: 상자가 차례로 쌓이고 장면 높이는 시나리오와 언어로만 정해진다", (_, c) => {
    const { g } = c;
    expect(g.ready.y).toBe(bottom(g.gantt) + 8);
    expect(g.table.y).toBe(bottom(g.ready) + 8);
    expect(g.strip.y).toBe(bottom(g.table) + 8);
    expect(g.h).toBe(bottom(g.strip) + 8);
    expect(g.w).toBe(g.narrow ? 400 : 640);
    for (const b of [g.gantt, g.ready, g.table, g.strip])
      expect(right(b)).toBeLessThanOrEqual(g.w - 8);
  });
});
