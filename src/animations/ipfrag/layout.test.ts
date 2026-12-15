// IP 조각화 장면 배치 검사: 두 배치, 세 시나리오, 두 언어, 모든 단계의 글자가 칸 안에 들어가고 서로 닿지 않는다.
import { describe, expect, it } from "vitest";
import type { Locale } from "@/lib/i18n/config";
import { NODES, SCENARIOS, holes, ipFragFrames } from "./frames";
import {
  CHIP_GAP,
  CHIP_H,
  CHIP_ROW,
  IPFRAG_SCENE_TEXT,
  TABLE_ROWS,
  barX,
  chipW,
  columnsFor,
  counterLines,
  narrow,
  nodeAddrs,
  placeOf,
  rowCells,
  textW,
  wide,
  type Box,
  type Geometry,
} from "./layout";

const LOCALES: Locale[] = ["ko", "en"];
const overlap = (a: Box, b: Box) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const inside = (g: Geometry, b: Box) =>
  b.x >= 0 && b.y >= 0 && b.x + b.w <= g.w && b.y + b.h <= g.h;
const allFrames = (loc: Locale) => SCENARIOS.flatMap((sc) => ipFragFrames(sc, loc));

describe.each([
  ["WIDE", wide],
  ["NARROW", narrow],
] as const)("IP 조각화 배치 %s", (_name, make) => {
  const g = make();
  const boxes = [g.nodes.A, g.nodes.R, g.nodes.B, g.table, g.aBox, g.bBox, g.counters];

  it("상자가 그림 안에 있고 서로 겹치지 않는다", () => {
    for (const b of boxes) expect(inside(g, b)).toBe(true);
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++)
        expect(overlap(boxes[i], boxes[j]), `${i} ${j}`).toBe(false);
  });

  it("노드 이름과 주소, 링크의 MTU 글자가 제자리에 들어간다", () => {
    for (const n of NODES) {
      const b = g.nodes[n];
      const addrs = nodeAddrs(n);
      for (const a of addrs) expect(10 + textW(a, 11)).toBeLessThanOrEqual(b.w - 8);
      expect(38 + (addrs.length - 1) * 16 + 4).toBeLessThanOrEqual(b.h);
    }
    for (const l of Object.values(g.links)) {
      const w = textW("MTU 1500", 11);
      const left = l.anchor === "middle" ? l.labelX - w / 2 : l.labelX;
      const label = { x: left, y: l.labelY - 9, w, h: 11 };
      for (const n of NODES) expect(overlap(label, g.nodes[n])).toBe(false);
    }
  });

  it.each(LOCALES)("패킷 칩이 자리 칸 안에 들어가고 노드, 표와 겹치지 않는다 (%s)", (loc) => {
    for (const f of allFrames(loc)) {
      const per: Record<string, number> = {};
      for (const p of f.state.packets) per[placeOf(p)] = (per[placeOf(p)] ?? 0) + 1;
      for (const [place, n] of Object.entries(per)) {
        const slot = g.slots[place as keyof typeof g.slots];
        const labels = f.state.packets
          .filter((p) => placeOf(p) === place)
          .map((p) => (p.at === "lost" ? `${p.key} ${IPFRAG_SCENE_TEXT[loc].lost}` : p.key));
        if (slot.dir === "down") {
          for (const l of labels) expect(chipW(l), l).toBeLessThanOrEqual(slot.w);
          expect(slot.y + n * CHIP_ROW - (CHIP_ROW - CHIP_H)).toBeLessThanOrEqual(g.table.y - 2);
        } else {
          const total = labels.reduce((s, l) => s + chipW(l) + CHIP_GAP, -CHIP_GAP);
          expect(total).toBeLessThanOrEqual(slot.w);
          expect(slot.x + total).toBeLessThanOrEqual(g.w - 8);
        }
        const area =
          slot.dir === "down"
            ? { x: slot.x, y: slot.y, w: slot.w, h: n * CHIP_ROW }
            : { x: slot.x, y: slot.y, w: slot.w, h: CHIP_H };
        for (const node of NODES)
          expect(overlap(area, g.nodes[node]), `${place} ${node}`).toBe(false);
        expect(overlap(area, g.table)).toBe(false);
      }
    }
  });

  it.each(LOCALES)("헤더 표: 칸이 표 안에 들어가고 줄 수가 넉넉하다 (%s)", (loc) => {
    const cols = columnsFor(g, loc);
    expect(cols.at(-1)!).toBeLessThanOrEqual(g.table.x + g.table.w - 8);
    expect(textW(IPFRAG_SCENE_TEXT[loc].none, 11)).toBeLessThanOrEqual(g.table.w - 20);
    for (const f of allFrames(loc)) {
      expect(f.state.packets.length).toBeLessThanOrEqual(TABLE_ROWS);
      for (const p of f.state.packets) expect(rowCells(p, loc)).toHaveLength(7);
    }
    expect(22 + TABLE_ROWS * 18 + 5).toBeLessThanOrEqual(g.table.h);
  });

  it.each(LOCALES)("A 상자와 B 막대의 글자 (%s)", (loc) => {
    const t = IPFRAG_SCENE_TEXT[loc];
    const a = g.aBox;
    const b = g.bBox;
    for (const f of allFrames(loc)) {
      const s = f.state;
      const chips = [`pmtu ${s.pmtu}`, ...(s.mss !== null ? [`mss ${s.mss}`] : [])];
      const chipsEnd = a.x + 10 + chips.reduce((sum, c) => sum + chipW(c) + CHIP_GAP, -CHIP_GAP);
      const time = textW(`t ${s.t}ms`, 12);
      if (g.narrow) expect(chipsEnd + 8).toBeLessThanOrEqual(a.x + a.w - 10 - time);
      else expect(chipsEnd).toBeLessThanOrEqual(a.x + a.w - 8);
      expect(10 + textW(t.pathTitle, 11)).toBeLessThanOrEqual(a.w - 10);
      // 막대 아래 두 글자가 닿지 않는다
      const right = s.reasm.total === null ? t.unknownEnd : String(s.reasm.total);
      expect(10 + textW(t.status(s.reasm), 11) + 8 + textW(right, 11)).toBeLessThanOrEqual(
        b.w - 10,
      );
      expect(10 + textW(t.noReasm, 11)).toBeLessThanOrEqual(b.w - 10);
      // 구멍 이름표는 막대 안에서 서로 닿지 않는다
      const hs = holes(s.reasm).map((h) => {
        const cx = (barX(b, h.from) + barX(b, h.from + h.length)) / 2;
        const w = textW(`${h.from}-${h.from + h.length - 1}`, 11);
        return { x: cx - w / 2, w };
      });
      for (const h of hs) {
        expect(h.x).toBeGreaterThanOrEqual(b.x + 4);
        expect(h.x + h.w).toBeLessThanOrEqual(b.x + b.w - 4);
      }
      expect(
        10 + textW(t.reasmTitle, 11) + 8 + textW(`id ${s.reasm.id ?? 0}`, 11),
      ).toBeLessThanOrEqual(b.w - 10);
    }
  });

  it("카운터 두 줄이 상자 안에 들어간다", () => {
    for (const f of allFrames("ko"))
      for (const line of counterLines(f.state))
        expect(10 + textW(line, 11)).toBeLessThanOrEqual(g.counters.w - 10);
  });
});
