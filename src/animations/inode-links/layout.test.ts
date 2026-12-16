// inode 와 링크 장면 배치 검사 (OS-020, ADR-0008): 두 배치, 두 언어, 모든 단계에서 넘치거나 겹치지 않는지
import { describe, expect, it } from "vitest";
import { SCENARIOS, linkFrames, type LinkState } from "./frames";
import {
  LINK_SCENE_TEXT,
  ROW_H,
  blockCells,
  chipW,
  dirHead,
  edges,
  frameOf,
  geometry,
  nameRow,
  nodeParts,
  opParts,
  procParts,
  rowText,
  stripParts,
  textW,
  type Box,
  type Edge,
  type Geometry,
  type Placed,
} from "./layout";

const LOCALES = ["ko", "en"] as const;
const inside = (a: Box, b: Box) =>
  a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w + 0.01 && a.y + a.h <= b.y + b.h + 0.01;
const apart = (a: Box, b: Box) =>
  a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
/** 글자 상자: 기준선 위 10, 아래 3 */
const textBox = (p: Placed): Box => ({ x: p.x, y: p.y - 10, w: p.end - p.x, h: 13 });

function eachFrame(
  check: (s: LinkState, g: Geometry, at: string, l: (typeof LOCALES)[number]) => void,
) {
  for (const sc of SCENARIOS)
    for (const narrow of [false, true])
      for (const l of LOCALES)
        linkFrames(sc, l).forEach((f, i) =>
          check(f.state, geometry(sc, narrow), `${sc} ${narrow ? "narrow" : "wide"} ${l} ${i}`, l),
        );
}

describe("상자 (CASE-288)", () => {
  it("장면 안에 있고 서로 겹치지 않으며, 폭은 640 과 400", () => {
    for (const sc of SCENARIOS)
      for (const narrow of [false, true]) {
        const g = geometry(sc, narrow);
        expect(g.w).toBe(narrow ? 400 : 640);
        const cells = g.nodes.flatMap((_, i) => blockCells(g, i, sc === "open" ? 3 : 1));
        const all = [g.op, g.dir, ...(g.proc ? [g.proc] : []), ...g.nodes, ...cells, g.strip];
        for (const b of all) expect(inside(b, { x: 0, y: 0, w: g.w, h: g.h })).toBe(true);
        all.forEach((a, i) => all.slice(i + 1).forEach((b) => expect(apart(a, b)).toBe(true)));
      }
  });
});

describe("글자 (CASE-288)", () => {
  it("저마다의 상자 안에 들어가고 같은 상자 안에서 겹치지 않는다", () => {
    eachFrame((s, g, at, l) => {
      const groups: [Box, Placed[]][] = [];
      const o = opParts(s, l, g);
      groups.push([g.op, [o.cmd, o.call]]);
      expect(o.chipX + chipW(o.chip.label), at).toBeLessThan(o.call.x);
      const h = dirHead(l, g);
      const rows = s.names.flatMap((n, i) => {
        if (!n) return [];
        const b = nameRow(g, i);
        expect(inside(b, g.dir), at).toBe(true);
        expect(b.h).toBeLessThan(ROW_H);
        const t = rowText(b, n.name, String(n.ino), g);
        groups.push([b, [t.left, t.right]]);
        return [t.left, t.right];
      });
      groups.push([g.dir, [h.title, h.name, h.inode, ...rows]]);
      const p = procParts(s, l, g);
      if (p && g.proc) {
        expect(inside(p.row, g.proc), at).toBe(true);
        groups.push([g.proc, [p.title, p.text.left, p.text.right]]);
      }
      s.inodes.forEach((n, i) => {
        if (!n) return;
        const q = nodeParts(n, i, l, g);
        const parts = [q.kind, q.links, q.opens, q.body].flatMap((x) => [x.label, x.value]);
        groups.push([g.nodes[i], [q.head, ...parts]]);
        // 바뀐 값의 테두리가 이웃 글자를 덮지 않는다
        for (const v of [q.links.value, q.opens.value, q.body.value]) {
          expect(inside(frameOf(v), g.nodes[i]), at).toBe(true);
          for (const w of parts)
            if (w !== v && w.y === v.y)
              expect(apart(frameOf(v), textBox(w)), `${at} ${w.text}`).toBe(true);
        }
        blockCells(g, i, n.blocks.length).forEach((c, k) => {
          const b = s.blocks.find((x) => x?.no === n.blocks[k])!;
          expect(textW(b.text, g.px) + 6, `${at} ${b.text}`).toBeLessThanOrEqual(c.w);
        });
      });
      const r = stripParts(s, l, g);
      groups.push([
        g.strip,
        [r.out.label, r.out.value, ...r.counts.flatMap((c) => [c.label, c.value])],
      ]);
      for (const [box, list] of groups) {
        const boxes = list.map(textBox);
        boxes.forEach((b, i) => {
          expect(inside(b, box), `${at} "${list[i].text}"`).toBe(true);
          boxes
            .slice(i + 1)
            .forEach((c, k) =>
              expect(apart(b, c), `${at} "${list[i].text}" "${list[i + 1 + k].text}"`).toBe(true),
            );
        });
      }
    });
  });
  it("블록이 없다는 글과 빈 자리 글도 자리에 들어간다", () => {
    for (const l of LOCALES) {
      const t = LINK_SCENE_TEXT[l];
      const g = geometry("sym", true);
      expect(textW(t.noBlock, 11)).toBeLessThanOrEqual(g.blockW);
      expect(textW(t.free, 11)).toBeLessThanOrEqual(g.nodes[0].w);
    }
  });
});

const segments = (e: Edge) => e.points.slice(1).map((p, i) => [e.points[i], p] as const);

describe("선 (CASE-288)", () => {
  it("가로와 세로뿐이고 상자 사이 골을 벗어나지 않는다", () => {
    eachFrame((s, g, at) => {
      const right = g.dir.x + g.dir.w;
      for (const e of edges(s, g)) {
        for (const [a, b] of segments(e)) expect(a[0] === b[0] || a[1] === b[1], at).toBe(true);
        const data = e.key.startsWith("data:");
        const [lo, hi] = data ? [g.nodes[0].x + g.nodes[0].w, g.blockX] : [right, g.nodes[0].x];
        for (const [x] of e.points) {
          expect(x, `${at} ${e.key}`).toBeGreaterThanOrEqual(lo);
          expect(x, `${at} ${e.key}`).toBeLessThanOrEqual(hi);
        }
        // 화살촉 6px 앞에 꺾인 곳이 없다
        const n = e.points.length;
        expect(
          Math.abs(e.points[n - 1][0] - e.points[n - 2][0]),
          `${at} ${e.key}`,
        ).toBeGreaterThanOrEqual(6);
      }
    });
  });
  it("두 선이 같은 자리를 나란히 덮지 않는다", () => {
    eachFrame((s, g, at) => {
      const list = edges(s, g);
      list.forEach((e, i) =>
        list.slice(i + 1).forEach((f) => {
          for (const [a, b] of segments(e))
            for (const [c, d] of segments(f)) {
              const overlap = (k: 0 | 1) =>
                a[k] === b[k] &&
                c[k] === d[k] &&
                Math.abs(a[k] - c[k]) < 3 &&
                Math.min(Math.max(a[1 - k], b[1 - k]), Math.max(c[1 - k], d[1 - k])) -
                  Math.max(Math.min(a[1 - k], b[1 - k]), Math.min(c[1 - k], d[1 - k])) >
                  0;
              expect(overlap(0) || overlap(1), `${at} ${e.key} ${f.key}`).toBe(false);
            }
        }),
      );
    });
  });
  it("이름과 fd 는 모두 선이 있고, 점선은 적힌 이름이 표에 있을 때만 있다", () => {
    eachFrame((s, g, at) => {
      const keys = edges(s, g).map((e) => e.key);
      for (const n of s.names) if (n) expect(keys, at).toContain(`name:${n.name}`);
      expect(keys.includes("fd"), at).toBe(s.fd !== null);
      const target = s.inodes.find((n) => n?.target)?.target;
      expect(keys.includes("target"), at).toBe(
        s.names.some((n) => n !== null && n.name === target),
      );
    });
    const dashed = linkFrames("sym", "ko").map((f) =>
      edges(f.state, geometry("sym", false)).some((e) => e.dashed),
    );
    expect(dashed).toEqual([false, true, true, true, false, false, false, true, true, false]);
  });
});
