// 복제 장면 배치 검사: 두 배치, 네 시나리오, 두 언어, 모든 단계의 글자가 그림과 제 상자 안에 들어가고 서로 겹치지 않는다
// (e2e 의 재생기 검사와 같은 기준: 겹침은 가로세로 모두 2px 넘게 겹칠 때). 칩 글자는 바로 앞 칩 사각형 안에 들어간다.
import { describe, expect, it } from "vitest";
import type { Locale } from "@/lib/i18n/config";
import { SCENARIOS, replicationFrames } from "./frames";
import { narrow, sceneItems, textBox, wide, type Box, type Item } from "./layout";

const LOCALES: Locale[] = ["ko", "en"];
const inside = (outer: Box, b: Box, slack = 0.5) =>
  b.x >= outer.x - slack &&
  b.y >= outer.y - slack &&
  b.x + b.w <= outer.x + outer.w + slack &&
  b.y + b.h <= outer.y + outer.h + slack;
const overlap = (a: Box, b: Box) =>
  Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 2 &&
  Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 2;

describe.each([
  ["WIDE", wide],
  ["NARROW", narrow],
] as const)("복제 배치 %s", (_n, make) => {
  it.each(SCENARIOS.flatMap((sc) => LOCALES.map((loc) => [sc, loc] as const)))(
    "%s %s: 모든 단계의 글자가 들어가고 겹치지 않는다",
    (sc, loc) => {
      const g = make(sc);
      const svg = { x: 0, y: 0, w: g.w, h: g.h };
      const frames = replicationFrames(sc, loc);
      frames.forEach((f, i) => {
        const items = sceneItems(f.state, g, loc);
        const texts = items.filter((it): it is Extract<Item, { t: "text" }> => it.t === "text");
        const problems: string[] = [];
        for (const it of items)
          if (it.t === "rect" && !inside(svg, it.box))
            problems.push(`사각형 밖: ${JSON.stringify(it.box)}`);
        texts.forEach((t, k) => {
          const b = textBox(t);
          if (!inside(svg, b)) problems.push(`그림 밖: ${t.text}`);
          if (!inside(t.within, b)) problems.push(`상자 밖: ${t.text}`);
          if (t.cls === "stage-iso-chip-label") {
            const prev = items[items.indexOf(t) - 1];
            if (prev?.t !== "rect" || !inside(prev.box, { ...b, y: prev.box.y, h: prev.box.h }))
              problems.push(`칩 넘침: ${t.text}`);
          }
          for (const u of texts.slice(k + 1))
            if (overlap(b, textBox(u))) problems.push(`겹침: ${t.text} / ${u.text}`);
        });
        expect(problems, `${sc} ${loc} 단계 ${i}`).toEqual([]);
      });
    },
  );

  it("시나리오마다 높이가 정해져 있다", () => {
    for (const sc of SCENARIOS) {
      const g = make(sc);
      expect(g.h).toBeGreaterThan(0);
      expect(make(sc).h).toBe(g.h);
    }
    // 동기 시나리오만 단계 칩 줄이 있고, 승격 시나리오만 타임라인 기록 상자가 있다
    expect(make("sync").lines.levels).not.toBeNull();
    expect(make("async").lines.levels).toBeNull();
    expect(make("failover").history).not.toBeNull();
    expect(make("down").history).toBeNull();
  });

  it("서버 칸과 띠가 겹치지 않는다", () => {
    for (const sc of SCENARIOS) {
      const g = make(sc);
      const boxes = [
        g.client,
        g.primary.panel,
        g.standby.panel,
        g.link,
        g.repl,
        g.slot,
        ...(g.history ? [g.history] : []),
      ];
      for (let a = 0; a < boxes.length; a++)
        for (let b = a + 1; b < boxes.length; b++) expect(overlap(boxes[a], boxes[b])).toBe(false);
      for (const p of [g.primary, g.standby])
        for (const b of [p.pos, p.rows, p.wal]) expect(inside(p.panel, b)).toBe(true);
    }
  });
});

describe("좁은 배치의 높이", () => {
  it("넓은 배치보다 높지만 800 을 넘지 않는다", () => {
    for (const sc of SCENARIOS) {
      expect(narrow(sc).h).toBeGreaterThan(wide(sc).h);
      expect(narrow(sc).h).toBeLessThanOrEqual(800);
    }
  });
});
