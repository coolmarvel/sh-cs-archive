// fork, exec, wait 장면 배치 검사 (OS-019, ADR-0008): 두 배치, 두 언어, 모든 시나리오와 단계에서 글자가 상자 안에 들고 겹치지 않는지
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import { SCENARIOS, forkFrames } from "./frames";
import {
  FORK_SCENE_TEXT,
  chipW,
  edgePoints,
  geometry,
  headParts,
  lineCells,
  opFooter,
  rowParts,
  statusParts,
  textW,
  type Box,
} from "./layout";

const cases = SCENARIOS.flatMap((sc) =>
  [false, true].flatMap((narrow) =>
    LOCALES.map((locale) => ({
      sc,
      narrow,
      locale,
      name: `${sc} ${narrow ? "좁게" : "넓게"} ${locale}`,
      g: geometry(sc, narrow),
      states: forkFrames(sc, locale).map((f) => f.state),
    })),
  ),
);
const apart = (a: Box, b: Box) =>
  a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;

describe.each(cases)("$name", ({ sc, narrow, locale, g, states }) => {
  const t = FORK_SCENE_TEXT[locale];
  it("상자가 장면 안에 들고 겹치지 않는다", () => {
    expect(g.w).toBe(narrow ? 400 : 640);
    const all = [g.op, ...g.boxes, ...g.panels];
    for (const b of all) {
      expect(b.x).toBeGreaterThanOrEqual(8);
      expect(b.x + b.w).toBeLessThanOrEqual(g.w - 8);
      expect(b.y + b.h).toBeLessThanOrEqual(g.h - 8);
    }
    all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(apart(a, b)).toBe(true)));
  });

  it("선은 가로와 세로뿐이고 다른 상자를 지나지 않는다", () => {
    for (const s of states)
      for (const [from, to] of s.edges) {
        const at = (pid: number) => s.slots.findIndex((x) => x.pid === pid);
        const pts = edgePoints(g, at(from), at(to));
        pts.slice(1).forEach(([x, y], i) => {
          const [px, py] = pts[i];
          expect(x === px || y === py).toBe(true);
          const seg = {
            x: Math.min(x, px),
            y: Math.min(y, py),
            w: Math.abs(x - px),
            h: Math.abs(y - py),
          };
          for (const b of g.boxes)
            expect(apart(seg, { x: b.x + 0.5, y: b.y + 0.5, w: b.w - 1, h: b.h - 1 })).toBe(true);
        });
      }
  });

  it("호출 띠의 글자가 띠 안에 든다", () => {
    const right = g.op.x + g.op.w - 8;
    for (const s of states) {
      expect(g.op.x + 12 + textW(s.op, g.px), s.op).toBeLessThanOrEqual(right);
      expect(opFooter(s, locale, g).end, s.op).toBeLessThanOrEqual(right);
    }
  });

  it("상자의 머리줄과 줄이 안에 들고 서로 겹치지 않는다", () => {
    for (const s of states)
      s.slots.forEach((slot, i) => {
        const b = g.boxes[i];
        if (slot.phase !== "live") {
          const text = slot.phase === "gone" ? t.gone(slot.pid) : t.unborn;
          expect(b.x + 8 + textW(text, 11)).toBeLessThanOrEqual(b.x + b.w - 4);
          return;
        }
        const h = headParts(slot, locale, g, i);
        expect(h.progEnd + 4).toBeLessThanOrEqual(g.chipInHead ? h.chip.x : b.x + b.w - 4);
        expect(h.chip.x + h.chip.w).toBeLessThanOrEqual(b.x + b.w - 4);
        for (const r of rowParts(slot, locale, g, i)) {
          expect(r.end + 4, `${r.label} ${r.value}`).toBeLessThanOrEqual(r.limit + 4);
          expect(r.box.y + r.box.h).toBeLessThanOrEqual(b.y + b.h);
        }
      });
  });

  it("아래 판의 글자가 판 안에 든다", () => {
    const p = g.panels[0];
    for (const s of states) {
      if (sc === "shell") {
        expect(
          textW(t.terminal, 11) + textW(t.foreground(s.foreground), 11) + 24,
        ).toBeLessThanOrEqual(p.w);
        for (const l of [...s.tty, ...(s.out ?? [])])
          expect(textW(l, g.px)).toBeLessThanOrEqual(p.w - 16);
        expect(textW(`out.txt: ${t.noFile}`, 11)).toBeLessThanOrEqual(p.w - 16);
      }
      if (sc === "wait") {
        const d = statusParts(s, locale, g);
        expect(d.low.cell.x + d.low.cell.w).toBeLessThanOrEqual(p.x + p.w - 8);
        if (d.chip)
          expect(d.x + chipW(d.chip.label) + 10 + textW(d.chip.text, g.px)).toBeLessThanOrEqual(
            p.x + p.w - 8,
          );
        expect(d.y2 + 20).toBeLessThanOrEqual(p.y + p.h);
      }
      if (sc === "daemon")
        for (const [a, b] of s.reaped)
          expect(textW(t.reapedBy(a, b), g.px)).toBeLessThanOrEqual(p.w - 24);
      if (sc === "twice") {
        const last = lineCells(g).at(-1)!;
        expect(last.x + last.w).toBeLessThanOrEqual(p.x + p.w - 8);
        expect(last.y + last.h).toBeLessThanOrEqual(p.y + p.h - 4);
      }
    }
  });
});
