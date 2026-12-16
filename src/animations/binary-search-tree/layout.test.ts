import { describe, expect, it } from "vitest";
import { SCENARIOS, bstFrames, type BstState } from "./frames";
import {
  CALL_Y,
  CHIP_H,
  CHIP_Y,
  LABEL_PX,
  LEGEND_Y,
  LEVELS,
  MARGIN,
  NODE_R,
  ROOT_Y,
  SCENE_TEXT,
  VIEW_H,
  VIEW_W,
  WALK_LABEL_Y,
  WALK_Y,
  at,
  chipW,
  keyX,
  labelAt,
  labels,
  textW,
  walkRow,
} from "./layout";

const LOCALES = ["ko", "en"] as const;
const each = (fn: (s: BstState, locale: (typeof LOCALES)[number], where: string) => void) => {
  for (const locale of LOCALES)
    for (const sc of SCENARIOS)
      bstFrames(sc, locale).forEach((f, i) => fn(f.state, locale, `${locale} ${sc} ${i}`));
};

/** 점과 선분 사이 거리 */
function distance(p: { x: number; y: number }, a: typeof p, b: typeof p) {
  const len2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
  const t = Math.max(
    0,
    Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / len2),
  );
  return Math.hypot(p.x - a.x - t * (b.x - a.x), p.y - a.y - t * (b.y - a.y));
}

describe("이진 탐색 트리 장면 배치", () => {
  it("노드끼리 겹치지 않고 그림 안에 있다", () => {
    each((s, _, where) => {
      const points = s.nodes.map((n) => at(s.scenario, n));
      if (s.ghost) points.push(at(s.scenario, s.ghost));
      for (const p of points) {
        expect(p.x - NODE_R, where).toBeGreaterThanOrEqual(MARGIN);
        expect(p.x + NODE_R, where).toBeLessThanOrEqual(VIEW_W - MARGIN);
        expect(p.y + NODE_R, where).toBeLessThan(WALK_LABEL_Y - LABEL_PX);
      }
      points.forEach((p, i) =>
        points.slice(i + 1).forEach((q) => {
          expect(Math.hypot(p.x - q.x, p.y - q.y), where).toBeGreaterThan(2 * NODE_R + 4);
        }),
      );
    });
  });
  it("층 수 표가 실제 가장 깊은 나무와 같다", () => {
    for (const sc of SCENARIOS) {
      const deepest = Math.max(
        ...bstFrames(sc, "ko").map((f) =>
          Math.max(f.state.height, f.state.ghost ? f.state.ghost.depth + 1 : 0),
        ),
      );
      expect(deepest, sc).toBe(LEVELS[sc]);
    }
  });
  it("간선이 잇지 않는 노드를 지나지 않는다", () => {
    each((s, _, where) => {
      const byId = new Map(s.nodes.map((n) => [n.id, n]));
      for (const n of s.nodes) {
        if (n.parent === null) continue;
        const parent = byId.get(n.parent)!;
        for (const other of s.nodes)
          if (other !== n && other !== parent)
            expect(
              distance(at(s.scenario, other), at(s.scenario, parent), at(s.scenario, n)),
              where,
            ).toBeGreaterThan(NODE_R + 2);
      }
    });
  });
  it("이름표가 노드, 다른 이름표와 겹치지 않고 그림 안에 있다", () => {
    each((s, locale, where) => {
      const boxes = labels(s, locale).map(({ node, text }) => {
        const p = labelAt(s.scenario, node, text);
        const w = textW(text, LABEL_PX);
        const x = p.anchor === "start" ? p.x : p.x - w;
        return { x, w, y: p.y - 9, h: 12 };
      });
      boxes.forEach((b, i) => {
        expect(b.x, where).toBeGreaterThanOrEqual(MARGIN);
        expect(b.x + b.w, where).toBeLessThanOrEqual(VIEW_W - MARGIN);
        for (const n of s.nodes) {
          const c = at(s.scenario, n);
          const dx = Math.max(b.x - c.x, 0, c.x - (b.x + b.w));
          const dy = Math.max(b.y - c.y, 0, c.y - (b.y + b.h));
          expect(Math.hypot(dx, dy), where).toBeGreaterThan(NODE_R);
        }
        for (const o of boxes.slice(i + 1))
          expect(b.x + b.w < o.x || o.x + o.w < b.x || b.y + b.h < o.y || o.y + o.h < b.y).toBe(
            true,
          );
      });
    });
  });
  it("맨 위 줄, 칩, 중위 순회 줄, 범례가 들어맞는다", () => {
    each((s, locale, where) => {
      const t = SCENE_TEXT[locale];
      const top = textW(s.call, 13) + textW(t.height(s.height, s.compares), 13);
      expect(top + 12, where).toBeLessThanOrEqual(VIEW_W - 2 * MARGIN);
      if (s.chip) expect(MARGIN + chipW(t.chips[s.chip]), where).toBeLessThan(VIEW_W - MARGIN);
      const row = walkRow(s).map(({ key, text }) => ({
        x: keyX(s.scenario, key),
        w: textW(text, 13),
      }));
      row.forEach((c, i) => {
        if (i > 0) expect(c.x - c.w / 2 - (row[i - 1].x + row[i - 1].w / 2)).toBeGreaterThan(3);
      });
    });
    for (const locale of LOCALES)
      for (const text of [SCENE_TEXT[locale].legend, SCENE_TEXT[locale].legendColors])
        expect(textW(text, LABEL_PX)).toBeLessThanOrEqual(VIEW_W - 2 * MARGIN);
    expect(CHIP_Y).toBeGreaterThan(CALL_Y + 4);
    expect(ROOT_Y - NODE_R).toBeGreaterThan(CHIP_Y + CHIP_H);
    expect(WALK_Y - 13).toBeGreaterThan(WALK_LABEL_Y);
    expect(LEGEND_Y - 11).toBeGreaterThan(WALK_Y + 3);
    expect(VIEW_H).toBeGreaterThan(LEGEND_Y + 4);
  });
  it("중위 순회 줄은 노드의 가로 자리와 같은 차례다", () => {
    each((s, _, where) => {
      const xs = s.nodes.map((n) => keyX(s.scenario, n.key));
      expect(
        [...xs].sort((a, b) => a - b),
        where,
      ).toEqual(xs);
    });
  });
});
