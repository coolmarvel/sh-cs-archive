// 세마포어 장면 배치 검사: 두 배치, 세 시나리오, 두 언어, 모든 단계의 글자가 칸 안에 들어가고 서로 닿지 않는다.
import { describe, expect, it } from "vitest";
import type { Locale } from "@/lib/i18n/config";
import { CODE, SCENARIOS, THREADS, bufferFrames, type BufferScenario } from "./frames";
import {
  CHIP_H,
  CHIP_ROW,
  CODE_X,
  SEM_SCENE_TEXT,
  SLOT,
  chipRow,
  chipW,
  codeY,
  headLayout,
  monitorLabel,
  narrow,
  slotXY,
  stateChips,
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
const boxesOf = (g: Geometry) =>
  [
    ...Object.values(g.panels),
    g.queue,
    ...Object.values(g.sems),
    ...(g.monitor ? [g.monitor] : []),
  ].filter((b): b is Box => !!b);

describe.each([
  ["WIDE", wide],
  ["NARROW", narrow],
] as const)("세마포어 배치 %s", (_name, make) => {
  it.each(SCENARIOS)("칸과 상자가 그림 안에 있고 서로 겹치지 않는다 (%s)", (sc: BufferScenario) => {
    const g = make(sc);
    const boxes = boxesOf(g);
    for (const b of boxes) expect(inside(g, b)).toBe(true);
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++)
        expect(overlap(boxes[i], boxes[j]), `${i} ${j}`).toBe(false);
    for (const t of THREADS[sc]) expect(g.panels[t], t).toBeDefined();
  });

  it.each(SCENARIOS)("코드 줄과 예외 칩이 칸 안에 들어간다 (%s)", (sc: BufferScenario) => {
    const g = make(sc);
    for (const t of THREADS[sc]) {
      const p = g.panels[t]!;
      const code = CODE[sc][t]!;
      for (const line of code) expect(CODE_X + textW(line, 12), line).toBeLessThanOrEqual(p.w - 8);
      expect(codeY(p, code.length - 1) + 4).toBeLessThanOrEqual(p.y + p.h);
      for (const f of bufferFrames(sc, "ko")) {
        const th = f.state.threads.find((x) => x.name === t)!;
        if (!th.error) continue;
        expect(6 + chipW(th.error)).toBeLessThanOrEqual(p.w - 6);
        expect(codeY(p, code.length) - 7 + CHIP_H).toBeLessThanOrEqual(p.y + p.h - 4);
      }
    }
  });

  it.each(SCENARIOS)(
    "칸 머리의 이름, 상태 칩, 쥔 것 칩이 겹치지 않는다 (%s)",
    (sc: BufferScenario) => {
      const g = make(sc);
      for (const f of bufferFrames(sc, "ko"))
        for (const th of f.state.threads) {
          const p = g.panels[th.name]!;
          const h = headLayout(p, th);
          const right = h.holds.length ? h.holds[0].x : p.x + p.w - 8;
          expect(h.stateX + h.stateW + 6, `${f.state.t} ${th.name}`).toBeLessThanOrEqual(right);
          expect(h.holds.every((c) => c.x + c.w <= p.x + p.w - 8)).toBe(true);
        }
    },
  );

  it.each(LOCALES)("버퍼 상자: 이름, 시각, 두 칸 (%s)", (loc) => {
    for (const sc of SCENARIOS) {
      const g = make(sc);
      const q = g.queue;
      const last = bufferFrames(sc, loc).at(-1)!.state.t;
      expect(10 + textW("q", 13) + 8 + textW(`t ${last}ms`, 12)).toBeLessThanOrEqual(q.w - 10);
      const a = slotXY(q, 0);
      const b = slotXY(q, 1);
      expect(a.x).toBeGreaterThanOrEqual(q.x + 8);
      expect(b.x + SLOT).toBeLessThanOrEqual(q.x + q.w - 8);
      expect(a.y).toBeGreaterThan(q.y + 24);
      expect(a.y + SLOT).toBeLessThanOrEqual(q.y + q.h - 8);
    }
  });

  it.each(LOCALES)("세마포어 상자: 이름, 허가, 기다리는 칩 (%s)", (loc) => {
    const t = SEM_SCENE_TEXT[loc];
    for (const sc of SCENARIOS) {
      const g = make(sc);
      for (const f of bufferFrames(sc, loc))
        for (const sem of f.state.sems) {
          const b = g.sems[sem.name]!;
          // 이름(13px) 오른쪽 끝 < "허가" 왼쪽 끝 (허가 글자는 b.w - 26 에서 오른쪽 맞춤)
          expect(10 + textW(sem.name, 13) + 2).toBeLessThan(b.w - 26 - textW(t.permits, 11));
          expect(textW(String(sem.permits), 16)).toBeLessThanOrEqual(26 - 10 - 4);
          const row = chipRow(b.x + 10, t.waiters, sem.waiters);
          for (const c of row) expect(c.x + c.w).toBeLessThanOrEqual(b.x + b.w - 8);
        }
    }
  });

  it.each(LOCALES)("모니터 상자: 주인, 입구, 대기 집합 칩 (%s)", (loc) => {
    const t = SEM_SCENE_TEXT[loc];
    const g = make("ifWait");
    const b = g.monitor!;
    for (const f of bufferFrames("ifWait", loc)) {
      const m = f.state.monitor!;
      const owner = m.owner ? t.owner(m.owner) : t.free;
      expect(10 + textW(t.monitor, 13) + 8 + textW(owner, 11)).toBeLessThanOrEqual(b.w - 10);
      for (const names of [m.entry, m.waitSet])
        for (const c of chipRow(b.x + 10, monitorLabel(loc), names))
          expect(c.x + c.w, names.join(",")).toBeLessThanOrEqual(b.x + b.w - 8);
    }
    expect(60 + CHIP_H).toBeLessThanOrEqual(b.h - 6);
  });

  it.each(LOCALES)("판정 칩이 칩 열 안에 들어가고 아래 칸에 닿지 않는다 (%s)", (loc) => {
    for (const sc of ["ordered", "mutexFirst"] as const) {
      const g = make(sc);
      const at = g.chips!;
      for (const f of bufferFrames(sc, loc)) {
        const chips = stateChips(f.state, loc);
        for (const c of chips) expect(at.x + chipW(c.label)).toBeLessThanOrEqual(at.x + at.w);
        const bottom = at.y + chips.length * CHIP_ROW;
        const below = boxesOf(g).filter(
          (b) => b.y >= at.y && b.x < at.x + at.w && at.x < b.x + b.w,
        );
        for (const b of below) expect(bottom).toBeLessThanOrEqual(b.y);
        expect(bottom).toBeLessThanOrEqual(g.h);
        // 칩 열은 버퍼 상자 아래, 옆 칸과 겹치지 않는다
        for (const b of boxesOf(g))
          for (let i = 0; i < chips.length; i++)
            expect(
              overlap(b, { x: at.x, y: at.y + i * CHIP_ROW, w: chipW(chips[i].label), h: CHIP_H }),
            ).toBe(false);
      }
    }
  });
});
