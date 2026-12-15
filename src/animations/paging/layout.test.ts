// 페이징 장면 배치 검사: 두 배치, 네 시나리오, 두 언어, 모든 단계의 글자가 칸 안에 들어가고 서로 닿지 않는다.
import { describe, expect, it } from "vitest";
import type { Locale } from "@/lib/i18n/config";
import { SCENARIOS, pagingFrames } from "./frames";
import {
  CHIP_H,
  PAGING_SCENE_TEXT,
  TABLE_ROWS,
  TLB_ROWS,
  VMA_ROWS,
  accessCells,
  accessPlaces,
  bitsText,
  chipW,
  countLines,
  narrow,
  tableRows,
  tableXs,
  textW,
  tlbCells,
  tlbXs,
  vmaText,
  wide,
  type Box,
} from "./layout";

const LOCALES: Locale[] = ["ko", "en"];
const inside = (outer: Box, b: Box) =>
  b.x >= outer.x &&
  b.y >= outer.y &&
  b.x + b.w <= outer.x + outer.w &&
  b.y + b.h <= outer.y + outer.h;
const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const all = (loc: Locale) => SCENARIOS.flatMap((sc) => pagingFrames(sc, loc));

describe.each([
  ["WIDE", wide],
  ["NARROW", narrow],
] as const)("페이징 배치 %s", (_n, make) => {
  const g = make();
  const svg = { x: 0, y: 0, w: g.w, h: g.h };
  const boxes = [g.access, g.cpu, g.tlb, g.l1, g.l2, g.vma, g.fault, g.counts];

  it("상자가 그림 안에 있고 서로 겹치지 않는다", () => {
    for (const b of boxes) expect(inside(svg, b)).toBe(true);
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) expect(overlap(boxes[i], boxes[j])).toBe(false);
  });

  it.each(LOCALES)(
    "접근 줄: 명령 칩, 주소, 칸 다섯, 칸 이름, 단계 칩이 줄 안에 들어가고 겹치지 않는다 (%s)",
    (loc) => {
      const t = PAGING_SCENE_TEXT[loc];
      for (const op of ["read", "write"]) {
        const p = accessPlaces(g, op);
        expect(p.end).toBeLessThanOrEqual(g.access.x + g.access.w - 8);
        for (const label of t.labels) expect(textW(label, 11)).toBeLessThanOrEqual(g.cellW);
        for (const label of Object.values(t.stage)) {
          const w = chipW(label);
          if (g.stageAt.right) expect(g.stageAt.x - w).toBeGreaterThanOrEqual(p.end + 8);
          else {
            expect(g.stageAt.x + w).toBeLessThanOrEqual(g.access.x + g.access.w - 8);
            expect(g.stageAt.y + CHIP_H).toBeLessThanOrEqual(g.access.y + g.access.h);
          }
        }
      }
      for (const f of all(loc)) {
        const cells = accessCells(f.state);
        if (cells) for (const c of cells) expect(textW(c, 13) + 8).toBeLessThanOrEqual(g.cellW);
      }
    },
  );

  it.each(LOCALES)("상자 이름과 고정 글자가 상자 안에 들어간다 (%s)", (loc) => {
    const t = PAGING_SCENE_TEXT[loc];
    const inner = (b: Box) => b.w - 16;
    for (const p of ["A", "B"])
      expect(textW(t.cpu, 11) + 8 + chipW(t.proc(p))).toBeLessThanOrEqual(inner(g.cpu));
    expect(textW(t.tlb, 11)).toBeLessThanOrEqual(inner(g.tlb));
    for (const f of [0x01, 0x09, 0x0a])
      expect(textW(t.table(1, f), 11)).toBeLessThanOrEqual(inner(g.l1));
    for (const s of [t.unused, t.noFault, t.vma, t.empty])
      expect(textW(s, 11)).toBeLessThanOrEqual(inner(g.l2));
    for (const s of [true, false])
      for (const b of t.bits({ protection: s, write: s, user: s }))
        expect(textW(b, 11)).toBeLessThanOrEqual(inner(g.fault));
    expect(chipW(t.code(7)) + 6 + chipW("SIGSEGV")).toBeLessThanOrEqual(inner(g.fault));
  });

  it.each(LOCALES)("모든 단계: TLB, 표, 영역, 누적 수 글자가 상자 안에 들어간다 (%s)", (loc) => {
    const t = PAGING_SCENE_TEXT[loc];
    for (const f of all(loc)) {
      const s = f.state;
      expect(s.tlb.length).toBeLessThanOrEqual(TLB_ROWS);
      const tx = tlbXs(g.tlb, g.px);
      t.tlbHead.forEach((h, i) => {
        const end = (tx[i + 1] ?? g.tlb.x + g.tlb.w - 8) - 4;
        expect(tx[i] + textW(h, 11)).toBeLessThanOrEqual(end);
      });
      for (const e of s.tlb)
        tlbCells(e).forEach((c, i) => {
          const end = (tx[i + 1] ?? g.tlb.x + g.tlb.w - 8) - 4;
          expect(tx[i] + textW(c, g.px)).toBeLessThanOrEqual(end);
        });
      for (const [table, box] of [
        [s.l1, g.l1],
        [s.l2, g.l2],
      ] as const) {
        if (!table) continue;
        const rows = tableRows(table, s);
        expect(rows.length).toBeLessThanOrEqual(TABLE_ROWS);
        const [x0, x1, x2] = tableXs(box, g.px);
        const chip = Math.max(chipW(t.rowChip.missing), chipW(t.rowChip.denied));
        t.tableHead.forEach((h, i) =>
          expect([x0, x1, x2][i] + textW(h, 11)).toBeLessThanOrEqual(
            [x1, x2, box.x + box.w - 8][i] - 4,
          ),
        );
        for (const r of rows) {
          expect(x0 + textW("F", g.px)).toBeLessThanOrEqual(x1 - 4);
          expect(x1 + textW("00", g.px)).toBeLessThanOrEqual(x2 - 4);
          expect(x2 + textW(bitsText(r.entry), g.px) + 6 + chip).toBeLessThanOrEqual(
            box.x + box.w - 8,
          );
        }
      }
      expect(s.vmas.length).toBeLessThanOrEqual(VMA_ROWS);
      for (const v of s.vmas) expect(8 + textW(vmaText(v), g.px)).toBeLessThanOrEqual(g.vma.w - 8);
      expect(8 + textW(t.rss(s.rss), 11)).toBeLessThanOrEqual(g.vma.w - 8);
      const lines = countLines(s, loc, g);
      expect(lines.length).toBe(g.countLines);
      for (const l of lines) expect(10 + textW(l, g.px)).toBeLessThanOrEqual(g.counts.w - 10);
    }
  });
});
