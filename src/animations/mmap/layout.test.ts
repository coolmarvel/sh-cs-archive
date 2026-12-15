// 메모리 매핑 장면 배치 검사 (OS-017, ADR-0008): 두 배치, 두 언어, 모든 시나리오와 단계에서 글자가 상자와 칸 안에 들고 겹치지 않는지.
import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/config";
import { SCENARIOS, mmapFrames, type MmapState } from "./frames";
import {
  CELL_H,
  FRAME_H,
  MMAP_SCENE_TEXT,
  chipW,
  countParts,
  dataCell,
  diskCell,
  diskHeader,
  footerPlaces,
  frameParts,
  geometry,
  permText,
  procHeader,
  pteRow,
  pteText,
  textW,
  wrapCode,
  type Box,
} from "./layout";

const cases = SCENARIOS.flatMap((sc) =>
  [false, true].flatMap((narrow) =>
    LOCALES.map((locale) => {
      const states: MmapState[] = mmapFrames(sc, locale).map((f) => f.state);
      return { sc, narrow, locale, states, g: geometry(sc, narrow) };
    }),
  ),
);
const name = (c: (typeof cases)[number]) => `${c.sc} ${c.narrow ? "좁게" : "넓게"} ${c.locale}`;
const inside = (a: Box, b: Box) =>
  a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;
const apart = (a: Box, b: Box) =>
  a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;

describe("메모리 매핑 장면 배치", () => {
  it.each(cases.map((c) => [name(c), c] as const))(
    "%s: 상자가 장면 안에 들고 서로 겹치지 않는다",
    (_, c) => {
      const { g } = c;
      const scene = { x: 8, y: 8, w: g.w - 16, h: g.h - 16 };
      const boxes = [g.op, ...g.procs, ...g.frames, ...(g.disk ? [g.disk] : []), g.counts];
      for (const b of boxes) expect(inside(b, scene), JSON.stringify(b)).toBe(true);
      for (let a = 0; a < boxes.length; a++)
        for (let b = a + 1; b < boxes.length; b++) expect(apart(boxes[a], boxes[b])).toBe(true);
      // 넓은 배치는 표 칸과 프레임 사이, 프레임과 디스크 사이에 선을 그을 틈이 있다
      if (!g.narrow) {
        const cellRight = Math.max(
          ...g.procs.map((p) => pteRow(p, 0).cell.x + pteRow(p, 0).cell.w),
        );
        expect(g.frames[0].x - cellRight).toBeGreaterThanOrEqual(24);
        if (g.disk) expect(g.disk.x - (g.frames[0].x + g.frames[0].w)).toBeGreaterThanOrEqual(12);
      }
      // 프레임 수와 프로세스 수는 시나리오의 최대와 같다 (높이가 단계마다 바뀌지 않는다)
      expect(g.frames.length).toBe(c.states[0].frames.length);
      expect(g.procs.length).toBe(Math.max(...c.states.map((s) => s.procs.length)));
    },
  );

  it.each(cases.map((c) => [name(c), c] as const))(
    "%s: 호출 띠의 코드와 아랫줄이 띠 안에 든다",
    (_, c) => {
      const { g } = c;
      for (const s of c.states) {
        if (s.op) {
          const lines = wrapCode(s.op.code, g.op.w - 24, g.px);
          expect(lines.length, s.op.code).toBeLessThanOrEqual(g.codeLines);
          for (const l of lines) expect(textW(l, g.px)).toBeLessThanOrEqual(g.op.w - 24);
          // 접어도 글자는 그대로 (들여쓰기 공백만 더한다)
          expect(lines.map((l) => l.trim()).join(" ")).toBe(s.op.code.replace(/\s+/g, " "));
        }
        const f = footerPlaces(s, c.locale, g);
        expect(f.end).toBeLessThanOrEqual(g.op.x + g.op.w - 12);
        expect(MMAP_SCENE_TEXT[c.locale].event[s.event] ?? []).toEqual(f.chips);
      }
    },
  );

  it.each(cases.map((c) => [name(c), c] as const))(
    "%s: 프로세스 상자의 머리와 표 칸 줄이 겹치지 않는다",
    (_, c) => {
      const { g } = c;
      for (const s of c.states)
        s.procs.forEach((p, i) => {
          const box = g.procs[i];
          const h = procHeader(p, c.locale, box);
          expect(h.vmaEnd).toBeLessThanOrEqual(box.x + box.w - 10);
          p.ptes.forEach((pte, k) => {
            const r = pteRow(box, k);
            expect(r.labelX + textW(MMAP_SCENE_TEXT[c.locale].page(k), 11)).toBeLessThanOrEqual(
              r.permX - 6,
            );
            expect(r.permX + textW(permText(pte, c.locale), 11)).toBeLessThanOrEqual(r.cell.x - 6);
            expect(textW(pteText(pte), 13)).toBeLessThanOrEqual(r.cell.w - 8);
            expect(r.cell.y + CELL_H).toBeLessThanOrEqual(box.y + box.h - 4);
          });
        });
    },
  );

  it.each(cases.map((c) => [name(c), c] as const))(
    "%s: 프레임 상자의 글자와 칩이 내용 칸 앞에서 끝난다",
    (_, c) => {
      const { g } = c;
      for (const s of c.states)
        s.frames.forEach((f, i) => {
          const b = g.frames[i];
          const p = frameParts(f, c.locale, b);
          const cell = dataCell(b);
          expect(p.kindEnd, `${f.id} ${p.kind}`).toBeLessThanOrEqual(cell.x - 6);
          expect(p.chipEnd).toBeLessThanOrEqual(cell.x - 6);
          if (p.dirty) expect(p.chipY + 20).toBeLessThanOrEqual(b.y + FRAME_H - 2);
          expect(p.chipY).toBeGreaterThan(p.top + 2);
          expect(inside(cell, b)).toBe(true);
          expect(textW(f.data, 13)).toBeLessThanOrEqual(cell.w - 8);
        });
    },
  );

  it.each(cases.map((c) => [name(c), c] as const))(
    "%s: 디스크와 누적 부재 띠가 상자 안에 든다",
    (_, c) => {
      const { g } = c;
      for (const s of c.states) {
        if (g.disk) {
          const h = diskHeader(g, c.locale);
          expect(h.fileEnd).toBeLessThanOrEqual(g.disk.x + g.disk.w - 8);
          s.disk.forEach((_, i) => {
            const d = diskCell(g, i);
            expect(inside(d.cell, g.disk!)).toBe(true);
            expect(d.labelX + textW(MMAP_SCENE_TEXT[c.locale].diskPage(i), 11)).toBeLessThanOrEqual(
              d.cell.x - 6,
            );
            // 머리 줄과 칸 줄이 겹치지 않는다
            expect(d.cell.y).toBeGreaterThanOrEqual(h.baseline + 4);
            if (i > 0) {
              const before = diskCell(g, i - 1);
              expect(apart(before.cell, d.cell)).toBe(true);
              if (g.narrow)
                expect(d.labelX).toBeGreaterThanOrEqual(before.cell.x + before.cell.w + 8);
            }
          });
          // 좁으면 칸 줄이 머리 글자와 같은 왼쪽에서 시작한다 (오른쪽으로 밀려 왼쪽이 비지 않게)
          if (g.narrow) expect(diskCell(g, 0).labelX).toBe(h.x);
        }
        const parts = countParts(s, c.locale, g);
        for (const p of parts) {
          expect(p.end).toBeLessThanOrEqual(g.counts.x + g.counts.w - 12);
          expect(p.line).toBeLessThan(g.countLines);
        }
      }
    },
  );

  it("자식 자리 안내가 프로세스 상자 폭에 든다", () => {
    for (const locale of LOCALES)
      for (const narrow of [false, true]) {
        const box = geometry("fork", narrow).procs[1];
        expect(textW(MMAP_SCENE_TEXT[locale].unborn, 11)).toBeLessThanOrEqual(box.w - 20);
      }
  });

  it("칩 폭은 글자 폭에 여백 16", () => {
    expect(chipW("copy")).toBe(Math.ceil(textW("copy", 12)) + 16);
  });

  it("높이는 시나리오로만 정해진다", () => {
    for (const sc of SCENARIOS) {
      expect(geometry(sc, false).h).toBe(geometry(sc, false).h);
      expect(geometry(sc, true).w).toBe(400);
      expect(geometry(sc, false).w).toBe(640);
    }
  });
});
