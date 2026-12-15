// 교착 상태 장면 배치 검사: 두 배치, 세 시나리오, 두 언어, 모든 단계의 글자가 칸 안에 들어가고 서로 닿지 않는다.
import { describe, expect, it } from "vitest";
import type { Locale } from "@/lib/i18n/config";
import { CODE, SCENARIOS, THREADS, deadlockFrames, type DeadlockScenario } from "./frames";
import {
  CHIP_ROW,
  CODE_X,
  DEADLOCK_SCENE_TEXT,
  HOLD,
  NODE_R,
  STRIP_H,
  arc,
  chipW,
  codeY,
  footText,
  headLayout,
  narrow,
  stripChips,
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

describe.each([
  ["WIDE", wide],
  ["NARROW", narrow],
] as const)("교착 상태 배치 %s", (_name, make) => {
  it.each(SCENARIOS)(
    "칸, 잠금 상자, 그래프 띠가 그림 안에 있고 서로 겹치지 않는다 (%s)",
    (sc: DeadlockScenario) => {
      const g = make(sc);
      const boxes = [g.panels.T1, g.panels.T2, g.locks.A, g.locks.B, g.strip];
      for (const b of boxes) expect(inside(g, b)).toBe(true);
      for (let i = 0; i < boxes.length; i++)
        for (let j = i + 1; j < boxes.length; j++)
          expect(overlap(boxes[i], boxes[j]), `${i} ${j}`).toBe(false);
    },
  );

  it.each(SCENARIOS)("코드 줄과 아래 줄이 칸 안에 들어간다 (%s)", (sc: DeadlockScenario) => {
    const g = make(sc);
    for (const t of THREADS) {
      const p = g.panels[t];
      const code = CODE[sc][t];
      for (const line of code) expect(CODE_X + textW(line, 12), line).toBeLessThanOrEqual(p.w - 8);
      // 마지막 줄 기준선 + 4 가 칸 바닥 안
      expect(codeY(p, code.length - 1) + 4).toBeLessThanOrEqual(p.y + p.h);
      for (const loc of LOCALES)
        for (const f of deadlockFrames(sc, loc)) {
          const th = f.state.threads.find((x) => x.name === t)!;
          const foot = footText(th, sc, loc);
          if (!foot) continue;
          expect(CODE_X + textW(foot, 11)).toBeLessThanOrEqual(p.w - 8);
          expect(codeY(p, code.length) + 2 + 3).toBeLessThanOrEqual(p.y + p.h);
        }
    }
  });

  it.each(SCENARIOS)(
    "칸 머리의 이름, 상태 칩, 쥔 잠금 칩이 겹치지 않는다 (%s)",
    (sc: DeadlockScenario) => {
      const g = make(sc);
      for (const f of deadlockFrames(sc, "ko"))
        for (const th of f.state.threads) {
          const p = g.panels[th.name];
          const h = headLayout(p, th);
          const right = h.holdsX.length ? h.holdsX[0] : p.x + p.w - 8;
          expect(h.stateX + h.stateW + 6, `${f.state.t} ${th.name}`).toBeLessThanOrEqual(right);
          for (let i = 1; i < h.holdsX.length; i++)
            expect(h.holdsX[i - 1] + HOLD).toBeLessThanOrEqual(h.holdsX[i]);
        }
    },
  );

  it.each(LOCALES)("잠금 상자의 이름, 주인, 기다리는 칩이 상자 안에 들어간다 (%s)", (loc) => {
    const t = DEADLOCK_SCENE_TEXT[loc];
    for (const sc of SCENARIOS) {
      const g = make(sc);
      for (const f of deadlockFrames(sc, loc))
        for (const lk of f.state.locks) {
          const b = g.locks[lk.name];
          const owner = lk.owner ? t.owner(lk.owner) : t.free;
          expect(10 + textW(lk.name, 13) + 8 + textW(owner, 11)).toBeLessThanOrEqual(b.w - 10);
          const waitX = 10 + Math.ceil(textW(t.waiters, 11)) + 6;
          expect(waitX + lk.waiters.length * 30 - 4).toBeLessThanOrEqual(b.w - 8);
        }
    }
  });

  it.each(LOCALES)("기다림 그래프: 칩, 화살표 이름표, 띠 글자가 겹치지 않는다 (%s)", (loc) => {
    const t = DEADLOCK_SCENE_TEXT[loc];
    for (const sc of SCENARIOS) {
      const g = make(sc);
      const st = g.strip;
      for (const f of deadlockFrames(sc, loc)) {
        const chips = stripChips(f.state, loc);
        expect(10 + chips.length * CHIP_ROW).toBeLessThanOrEqual(STRIP_H);
        for (const c of chips) expect(g.chipsX + chipW(c.label)).toBeLessThanOrEqual(g.w - 8);
        for (const e of f.state.edges) {
          const a = arc(g, e.from, e.to);
          const half = textW(t.edge(e.lock), 11) / 2;
          // 이름표는 칩 열 왼쪽, 띠 글자(왼쪽 위 제목, 왼쪽 아래 시각) 오른쪽
          expect(a.labelX + half + 8).toBeLessThanOrEqual(g.chipsX);
          expect(a.labelX - half).toBeGreaterThan(st.x + 8 + textW(`t ${f.state.t}ms`, 12) + 6);
          expect(a.labelY - 10).toBeGreaterThan(st.y + 16 + 3);
          expect(a.labelY + 3).toBeLessThan(st.y + st.h);
        }
      }
      // 제목과 시각은 노드와 칩 열에 닿지 않는다
      expect(st.x + 8 + textW(t.graph, 11)).toBeLessThan(g.chipsX - 8);
      expect(st.x + 8 + textW(t.graph, 11)).toBeLessThan(g.nodes.T1.x - NODE_R + 200);
      expect(g.nodes.T2.x + NODE_R + 8).toBeLessThanOrEqual(g.chipsX);
    }
  });
});

describe("교착 상태 배치 크기", () => {
  it("넓은 배치 640, 좁은 배치 400 과 시나리오별 높이", () => {
    expect(SCENARIOS.map((sc) => [wide(sc).w, wide(sc).h, narrow(sc).w, narrow(sc).h])).toEqual([
      [640, 256, 400, 460],
      [640, 256, 400, 460],
      [640, 346, 400, 550],
    ]);
  });
});
