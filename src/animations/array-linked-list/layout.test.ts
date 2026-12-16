// 배열과 연결 리스트 장면 배치 검사 (DSA-010, ADR-0008): 두 배치, 두 언어, 모든 단계에서 넘치거나 겹치지 않는지
import { describe, expect, it } from "vitest";
import { SCENARIOS, listFrames, type ListsState } from "./frames";
import {
  LEGEND_BOX,
  SCENE_TEXT,
  afterLabel,
  arrayCounts,
  cellMid,
  cellX,
  countPlaces,
  dequeOrder,
  geometry,
  legendPlaces,
  linkPaths,
  linkedCounts,
  loopPath,
  nodeLabels,
  resultPlace,
  ringCounts,
  textW,
  type Box,
  type Geometry,
  type Row,
} from "./layout";

const LOCALES = ["ko", "en"] as const;
type L = (typeof LOCALES)[number];
const inside = (a: Box, b: Box) =>
  a.x >= b.x - 0.01 &&
  a.y >= b.y - 0.01 &&
  a.x + a.w <= b.x + b.w + 0.01 &&
  a.y + a.h <= b.y + b.h + 0.01;
const apart = (a: Box, b: Box) =>
  a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
/** 글자 상자: 기준선 위 10, 아래 3 */
const label = (text: string, px: number, x: number, y: number): Box => ({
  x,
  y: y - 10,
  w: textW(text, px),
  h: 13,
});
const centered = (text: string, px: number, mid: number, y: number) =>
  label(text, px, mid - textW(text, px) / 2, y);
const cellBox = (r: Row, i: number, y = r.y): Box => ({ x: cellX(r, i), y, w: r.w, h: r.h });

function eachFrame(check: (s: ListsState, g: Geometry, l: L, at: string) => void) {
  for (const sc of SCENARIOS)
    for (const narrow of [false, true])
      for (const l of LOCALES)
        listFrames(sc, l).forEach((f, i) =>
          check(f.state, geometry(sc, narrow), l, `${sc} ${narrow ? "narrow" : "wide"} ${l} ${i}`),
        );
}

/** 한 상자 안에서 겹치면 안 되는 것들 */
function parts(s: ListsState, g: Geometry, l: L): { box: Box; list: [string, Box][] }[] {
  const t = SCENE_TEXT[l];
  const out: { box: Box; list: [string, Box][] }[] = [];
  const head = (box: Box, name: string, counts: ReturnType<typeof arrayCounts>) => {
    const list: [string, Box][] = [[name, label(name, 13, box.x + 10, box.y + 19)]];
    for (const c of countPlaces(counts, box, g.narrow)) {
      list.push([c.label, label(c.label, 11, c.lx, c.y)]);
      // 바뀐 값의 테두리까지 자리로 본다
      list.push([c.key, { x: c.vx - 3, y: c.y - 10, w: c.vw + 6, h: 13 }]);
    }
    return list;
  };
  if (s.array && g.array) {
    const { box, row, indexY } = g.array;
    const list = head(box, "ArrayList", arrayCounts(s, l));
    s.array.cells.forEach((_, i) => {
      list.push([`cell ${i}`, cellBox(row, i)]);
      list.push([`index ${i}`, centered(String(i), 11, cellMid(row, i), indexY)]);
    });
    if (g.grow) {
      list.push(["old", label(`${t.old}: ${t.none}`, 11, box.x + 10, g.grow.oldY)]);
      s.array.old?.forEach((_, i) => list.push([`old ${i}`, cellBox(g.grow!.oldRow, i)]));
      list.push(["adds", label(t.adds, 11, box.x + 10, g.grow.addsY)]);
      s.array.adds.forEach((a, i) => {
        list.push([`add ${i}`, centered(a.item, 11, cellMid(row, i), g.grow!.addsY + 17)]);
        list.push([
          `copied ${i}`,
          centered(String(a.copied), 12, cellMid(row, i), g.grow!.addsY + 33),
        ]);
      });
    }
    out.push({ box, list });
  }
  if (s.linked && g.linked) {
    const { box, row, lowY } = g.linked;
    const list = head(box, "LinkedList", linkedCounts(s, l));
    for (const n of s.linked.nodes)
      list.push([`node ${n.item}`, cellBox(row, n.col, n.low ? lowY : row.y)]);
    for (const k of nodeLabels(s, g, l)) list.push([k.text, centered(k.text, 12, k.x, k.y)]);
    out.push({ box, list });
  }
  if (s.deque && g.ring) {
    const { box, row, headY, indexY, tailY, orderY } = g.ring;
    const list = head(box, "ArrayDeque", ringCounts(s, l));
    s.deque.cells.forEach((_, i) => {
      list.push([`cell ${i}`, cellBox(row, i)]);
      list.push([`index ${i}`, centered(String(i), 11, cellMid(row, i), indexY)]);
    });
    list.push(["head", centered("head", 12, cellMid(row, s.deque.head), headY)]);
    list.push(["tail", centered("tail", 12, cellMid(row, s.deque.tail), tailY)]);
    list.push(["order", label(t.order, 11, box.x + 10, orderY)]);
    list.push(["items", label(dequeOrder(s), 12, afterLabel(box.x + 10, t.order), orderY)]);
    out.push({ box, list });
  }
  return out;
}

describe("배치 (CASE-309)", () => {
  it("폭 640 과 400, 상자는 장면 안에서 겹치지 않는다", () => {
    eachFrame((s, g, l, at) => {
      expect(g.w).toBe(g.narrow ? 400 : 640);
      const boxes = [g.strip, ...parts(s, g, l).map((p) => p.box)];
      boxes.forEach((b, i) => {
        expect(inside(b, { x: 0, y: 0, w: g.w, h: g.h }), at).toBe(true);
        boxes.slice(i + 1).forEach((c) => expect(apart(b, c), at).toBe(true));
      });
    });
  });
  it("글자와 칸은 상자 안에 있고 서로 겹치지 않는다", () => {
    eachFrame((s, g, l, at) => {
      for (const { box, list } of parts(s, g, l))
        list.forEach(([name, b], i) => {
          expect(inside(b, box), `${at} ${name}`).toBe(true);
          list
            .slice(i + 1)
            .forEach(([other, c]) => expect(apart(b, c), `${at} ${name} ${other}`).toBe(true));
        });
    });
  });
  it("띠의 메서드와 돌려준 값 칩, 범례", () => {
    eachFrame((s, g, l, at) => {
      const op = label(s.op, 12, g.strip.x + 10, g.strip.y + 20);
      expect(inside(op, g.strip), at).toBe(true);
      const r = resultPlace(s, g, l);
      if (r) expect(r.x, at).toBeGreaterThan(op.x + op.w);
      const k = legendPlaces(l, s.scenario);
      expect(k.at(-1)!.end, at).toBeLessThanOrEqual(g.w - 8);
      const below = Math.max(...parts(s, g, l).map((p) => p.box.y + p.box.h));
      expect(g.legendY - LEGEND_BOX + 2, at).toBeGreaterThan(below);
    });
  });
});

describe("링크 (CASE-309)", () => {
  it("노드마다 next 와 prev 가 하나씩이고 노드 가장자리에서 끝난다", () => {
    eachFrame((s, g, _, at) => {
      if (!s.linked) return;
      const links = linkPaths(s.linked, g);
      const want = s.linked.nodes.reduce(
        (n, x) => n + Number(x.next !== null) + Number(x.prev !== null),
        0,
      );
      expect(links, at).toHaveLength(want);
      const { row, lowY, box } = g.linked!;
      const nodes = s.linked.nodes.map((n) => cellBox(row, n.col, n.low ? lowY : row.y));
      for (const k of links) {
        const [x, y] = k.tip;
        const touching = nodes.filter(
          (b) =>
            x >= b.x - 0.01 && x <= b.x + b.w + 0.01 && y >= b.y - 0.01 && y <= b.y + b.h + 0.01,
        );
        expect(touching, `${at} ${k.key}`).toHaveLength(1);
        const nums = k.d.match(/[\d.]+/g)!.map(Number);
        for (let i = 0; i < nums.length; i += 2)
          expect(inside({ x: nums[i], y: nums[i + 1], w: 0, h: 0 }, box), at).toBe(true);
      }
      for (const key of s.linked.fresh)
        expect(
          links.map((k) => k.key),
          at,
        ).toContain(key);
    });
  });
  it("한 화살표의 끝과 다른 화살표의 끝은 5 넘게 떨어진다", () => {
    eachFrame((s, g, _, at) => {
      if (!s.linked) return;
      const tips = linkPaths(s.linked, g).map((k) => k.tip);
      tips.forEach((a, i) =>
        tips
          .slice(i + 1)
          .forEach((b) => expect(Math.hypot(a[0] - b[0], a[1] - b[1]), at).toBeGreaterThan(5)),
      );
    });
  });
  it("원형 배열의 돌아오는 선은 글자를 지나지 않는다", () => {
    eachFrame((s, g, l, at) => {
      if (!s.deque || !g.ring) return;
      const { box, loopY, tailY, orderY } = g.ring;
      expect(loopY - (tailY + 3)).toBeGreaterThan(0);
      expect(orderY - 10 - loopY).toBeGreaterThan(0);
      const nums = loopPath(g, s.deque.cells.length)
        .d.match(/[\d.]+/g)!
        .map(Number);
      for (const x of nums) expect(x, at).toBeGreaterThan(0);
      expect(Math.max(...nums)).toBeLessThan(box.x + box.w);
      for (const [name, b] of parts(s, g, l)[0].list)
        expect(b.y <= loopY && b.y + b.h >= loopY, `${at} ${name}`).toBe(false);
    });
  });
});
