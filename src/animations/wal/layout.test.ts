// WAL 장면 배치 검사: 두 배치, 세 시나리오, 두 언어, 모든 단계의 글자가 칸 안에 들어가고 서로 닿지 않는다.
import { describe, expect, it } from "vitest";
import type { Locale } from "@/lib/i18n/config";
import { SCENARIOS, walFrames } from "./frames";
import {
  CHIP_H,
  PAGE_ROWS,
  WAL_ROWS,
  WAL_SCENE_TEXT,
  chipW,
  controlLines,
  logLines,
  narrow,
  pageLsn,
  positionLines,
  recordCells,
  recordXs,
  rowText,
  textW,
  txPlaces,
  walRows,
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
const all = (loc: Locale) => SCENARIOS.flatMap((sc) => walFrames(sc, loc));

describe.each([
  ["WIDE", wide],
  ["NARROW", narrow],
] as const)("WAL 배치 %s", (_n, make) => {
  const g = make();
  const svg = { x: 0, y: 0, w: g.w, h: g.h };

  it("칸과 상자가 그림 안에 있고 겹치지 않는다", () => {
    for (const p of [g.memory, g.disk]) {
      expect(inside(svg, p.panel)).toBe(true);
      for (const b of [p.page, p.wal, p.foot]) expect(inside(p.panel, b)).toBe(true);
      expect(overlap(p.page, p.wal) || overlap(p.wal, p.foot)).toBe(false);
    }
    expect(overlap(g.memory.panel, g.disk.panel)).toBe(false);
    for (const b of [g.txs, g.log]) expect(inside(svg, b)).toBe(true);
    expect(overlap(g.txs, g.memory.panel) || overlap(g.log, g.memory.panel)).toBe(false);
  });

  it.each(LOCALES)("칸 이름, 상자 이름, 서버 칩이 들어간다 (%s)", (loc) => {
    const t = WAL_SCENE_TEXT[loc];
    for (const label of Object.values(t.server))
      expect(8 + textW(t.memory, 13) + 8 + chipW(label) + 8).toBeLessThanOrEqual(g.memory.panel.w);
    for (const title of [t.pageTitle, t.fileTitle, t.walBuffer, t.walFile, t.position, t.control])
      expect(8 + textW(title, 11)).toBeLessThanOrEqual(g.memory.page.w - 8);
    for (const s of [t.empty, t.noBlock, t.zeroPage])
      expect(8 + textW(s, 11)).toBeLessThanOrEqual(g.memory.page.w - 8);
    expect(10 + textW(t.noLog, 11)).toBeLessThanOrEqual(g.log.w - 10);
  });

  it.each(LOCALES)("트랜잭션 칩이 줄 안에 들어간다 (%s)", (loc) => {
    for (const f of all(loc)) {
      const places = txPlaces(f.state.txs, loc, g.txs);
      for (const p of places) {
        expect(p.x + p.w).toBeLessThanOrEqual(g.txs.x + g.txs.w);
        expect(p.y + CHIP_H).toBeLessThanOrEqual(g.txs.y + g.txs.h);
      }
    }
  });

  it.each(LOCALES)("페이지, WAL 기록, 아래 상자, 로그 글자가 상자 안에 들어간다 (%s)", (loc) => {
    const pw = g.memory.page.w;
    for (const f of all(loc)) {
      const s = f.state;
      for (const page of [s.buffer, s.disk]) {
        if (!page) continue;
        expect(page.rows.length).toBeLessThanOrEqual(PAGE_ROWS);
        expect(8 + textW(pageLsn(page), 11) + 8 + chipW("dirty") + 8).toBeLessThanOrEqual(pw);
        for (const r of page.rows) expect(8 + textW(rowText(r), g.px)).toBeLessThanOrEqual(pw - 8);
      }
      const rows = walRows(s);
      expect(rows.memory.length).toBeLessThanOrEqual(WAL_ROWS);
      expect(rows.disk.length).toBeLessThanOrEqual(WAL_ROWS);
      const [xl, xk, xx] = recordXs(g.memory.wal, g.px);
      for (const r of [...rows.memory, ...rows.disk]) {
        const [lsn, kind, xid] = recordCells(r, g.narrow);
        expect(xl + textW(lsn, 11) + 4).toBeLessThanOrEqual(xk);
        expect(xk + textW(kind, g.px) + 6).toBeLessThanOrEqual(xx - textW(xid, g.px));
      }
      for (const l of [...positionLines(s, loc), ...controlLines(s)])
        expect(8 + textW(l, g.px)).toBeLessThanOrEqual(pw - 8);
      const lines = logLines(s.log, g);
      expect(lines.length).toBeLessThanOrEqual(g.logLines);
      for (const l of lines) expect(10 + textW(l, 11)).toBeLessThanOrEqual(g.log.w - 10);
      if (s.log) expect(lines.join(" ")).toBe(`LOG:  ${s.log}`);
    }
  });
});
