import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import { CODE, SCENARIOS, raceFrames } from "./frames";
import {
  CARD,
  CARD_H,
  CHIP_H,
  COUNT_H,
  NARROW,
  TIP,
  WIDE,
  arrow,
  boxes,
  codeBottom,
  monoW,
  rowTop,
  rows,
  sceneH,
  type RaceLayout,
} from "./layout";
import { RACE_SCENE_TEXT, access, chipRow } from "./race-demo";

/** 글자 폭 어림: 한글은 글자 크기만큼, 나머지는 0.6 배 */
const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

const LAYOUTS: [string, RaceLayout][] = [
  ["wide", WIDE],
  ["narrow", NARROW],
];

describe.each(LAYOUTS)("경쟁 상태 장면 배치 %s", (_, l) => {
  it("코드 한 벌과 두 칩이 그림 폭 안에, 코드 글자는 코드 칸 안에", () => {
    expect(l.listX).toBeGreaterThanOrEqual(8);
    expect(l.listRight).toBeLessThanOrEqual(l.w - 8);
    expect(l.listX + l.chipW + TIP).toBeLessThan(l.codeX - 4);
    expect(l.codeRight + 4).toBeLessThan(l.listRight - l.chipW - TIP);
    for (const lines of Object.values(CODE))
      for (const line of lines)
        expect(l.codeX + monoW(line, l.codePx), line).toBeLessThanOrEqual(l.codeRight);
    for (const loc of LOCALES) {
      expect(l.listX + textW(RACE_SCENE_TEXT[loc].code, 12)).toBeLessThan(l.w - 8);
      expect(CHIP_H).toBeLessThan(l.rowH);
    }
  });

  it("스레드 칸 안의 이름, 상태 칩 글자, r 칸이 칸 안에", () => {
    expect(CARD.nameDx + monoW("T1", 14) + 4).toBeLessThan(CARD.chipDx);
    expect(CARD.chipDx + CARD.chipW + 4).toBeLessThan(CARD.rLabelDx);
    expect(CARD.rBoxDx + CARD.rBoxW + 6).toBeLessThanOrEqual(l.cardW);
    for (const loc of LOCALES)
      for (const st of Object.values(RACE_SCENE_TEXT[loc].status))
        expect(textW(st, 12), st).toBeLessThan(CARD.chipW - 8);
    expect(CARD.rBoxH).toBeLessThan(CARD_H);
  });

  it.each(SCENARIOS)("%s: 칸끼리 겹치지 않고 세로로 차례대로, 그림 안에", (sc) => {
    const b = boxes(l, sc);
    expect(b.t1.y).toBeGreaterThanOrEqual(codeBottom(l, sc));
    for (const box of [b.t1, b.t2, b.count]) {
      expect(box.x).toBeGreaterThanOrEqual(8);
      expect(box.x + box.w).toBeLessThanOrEqual(l.w - 8);
    }
    if (l.narrow) {
      expect(b.count.y).toBeGreaterThan(b.t1.y + CARD_H + 20);
      expect(b.t2.y).toBeGreaterThan(b.count.y + COUNT_H + 20);
    } else {
      expect(b.t1.x + b.t1.w + 40).toBeLessThan(b.count.x);
      expect(b.count.x + b.count.w + 40).toBeLessThan(b.t2.x);
    }
    // 끝난 증가와 잃은 증가 글자
    for (const loc of LOCALES) {
      const t = RACE_SCENE_TEXT[loc];
      for (const text of [t.finished(2), t.lost(1)]) {
        const w = textW(text, 12);
        if (b.tallyAnchor === "start") expect(b.tally.x + w).toBeLessThan(l.w - 8);
        else {
          expect(b.tally.x - w / 2).toBeGreaterThan(b.t1.x + b.t1.w);
          expect(b.tally.x + w / 2).toBeLessThan(b.t2.x);
        }
      }
      expect(textW(t.count, 11)).toBeLessThan(b.count.w - 8);
    }
    const lastText = Math.max(b.tally.y2, b.t2.y + CARD_H);
    if (sc === "interleave") expect(sceneH(l, sc)).toBeGreaterThan(lastText);
    else {
      expect(b.extra.y).toBeGreaterThan(lastText);
      expect(b.extra.x + b.extra.w).toBeLessThanOrEqual(l.w - 8);
      expect(sceneH(l, sc)).toBeGreaterThanOrEqual(b.extra.y + b.extra.h);
    }
  });

  it.each(SCENARIOS)("%s: 화살표 이름표는 칸 사이 빈자리에, 칩은 코드 줄 안에", (sc) => {
    const b = boxes(l, sc);
    for (const loc of LOCALES) {
      for (const f of raceFrames(sc, loc)) {
        const acc = access(f.state, loc);
        for (const th of f.state.threads) {
          const r = chipRow(f.state, th);
          expect(r).toBeGreaterThanOrEqual(1);
          expect(r).toBeLessThanOrEqual(rows(sc));
          expect(rowTop(l, r) + l.rowH).toBeLessThanOrEqual(codeBottom(l, sc));
        }
        if (!acc) continue;
        const a = arrow(l, sc, acc.thread, acc.toCount);
        const w = textW(acc.label, 12);
        if (l.narrow) {
          // 세로 화살표 옆: 그림 안, 화살표 사이 높이 안
          const x0 = a.anchor === "end" ? a.labelX - w : a.labelX;
          expect(x0).toBeGreaterThan(8);
          expect(x0 + w).toBeLessThan(l.w - 8);
          expect(Math.abs(a.y2 - a.y1)).toBeGreaterThanOrEqual(20);
        } else {
          const gap = Math.abs(a.x2 - a.x1);
          expect(w, acc.label).toBeLessThan(gap - 4);
          expect(a.labelY - 12).toBeGreaterThan(b.t1.y - 20);
        }
      }
    }
  });

  it("잠금 상자와 CAS 상자의 글자가 상자 안에", () => {
    const b = boxes(l, "cas");
    for (const loc of LOCALES) {
      const t = RACE_SCENE_TEXT[loc];
      for (const [e, a, ok] of [
        [0, 1, false],
        [1, 1, true],
      ] as const) {
        expect(textW(t.cas(e, a, ok), 12)).toBeLessThan(b.extra.w - 16);
        expect(monoW(`T2 compareAndSet(${e}, ${e + 1})`, 12)).toBeLessThan(b.extra.w - 16);
      }
      expect(textW(t.casIdle, 11)).toBeLessThan(b.extra.w - 16);
      // 잠금 상자: lock, 주인 칸, 기다림 이름표와 칸 하나
      const m = boxes(l, "mutex").extra;
      const waitLabelX = m.w / 2 + 28;
      expect(56 + textW(t.owner, 11) + 4).toBeLessThan(112);
      expect(waitLabelX + textW(t.waiting, 11) + 4).toBeLessThan(waitLabelX + 64);
      expect(waitLabelX + 64 + 44).toBeLessThan(m.w - 4);
      expect(112 + 44 + 8).toBeLessThan(waitLabelX);
    }
  });
});
