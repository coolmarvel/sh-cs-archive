import { describe, expect, it } from "vitest";
import { NODE_POS } from "@/animations/bfs/layout";
import { STRIP_LABEL_X, STRIP_X, VIEW_W } from "@/animations/dfs/layout";
import { CODE, dijkstraFrames, pathTo, pathWeight, W_EDGES } from "./frames";
import { SCENE_TEXT, stageLabel } from "./dijkstra-demo";
import { PQ_CELL, PQ_MAX, W_BOX_W, pqX } from "./layout";

/** 글자 폭 어림: 한글은 글자 크기만큼, 나머지는 0.6 배 */
const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

describe("CASE-050 기본: 게으른 우선순위 큐", () => {
  it("확정 순서 A C B D E, 낡은 항목 (4,B) 와 (9,D), 거리 0 3 1 8 11, 21단계", () => {
    const f = dijkstraFrames("basic", "ko");
    expect(f).toHaveLength(21);
    const labels = f.map((x) => stageLabel(x.state));
    expect(labels[6]).toBe("fix C-B 3 | (3,B) (4,B)");
    expect(labels[11]).toBe("fix B-D 8 | (4,B) (8,D) (9,D)");
    expect(labels[12]).toBe("stale (4,B) | (8,D) (9,D)");
    expect(labels[17]).toBe("stale (9,D) | (11,E)");
    expect(labels[20]).toBe("end 0 3 1 8 11");
    const end = f[20].state;
    expect(end.order).toEqual([0, 2, 1, 3, 4]);
    expect(end.edgeTo).toEqual([null, 2, 0, 1, 3]);
    expect([end.polls, end.stale]).toEqual([7, 2]);
    expect(f.filter((x) => x.state.event === "fix")).toHaveLength(6);
  });
});

describe("CASE-051 BFS 와 비교", () => {
  it("BFS 길 A-B-D-E 는 간선 3, 무게 12. 다익스트라 길 A-C-B-D-E 는 간선 4, 무게 11", () => {
    const f = dijkstraFrames("bfsVs", "en");
    const bfs = f[2].state;
    expect(bfs.path).toEqual([0, 1, 3, 4]);
    expect(pathWeight(bfs.path, W_EDGES)).toBe(12);
    const dj = f.at(-1)!.state;
    expect(dj.path).toEqual([0, 2, 1, 3, 4]);
    expect(pathWeight(dj.path, W_EDGES)).toBe(11);
    expect(pathTo(dj.edgeTo, 1)).toEqual([0, 2, 1]);
    expect(stageLabel(f[5].state)).toBe("path A C B D E");
  });

  it("pathTo: 목표가 배열 밖이거나 닿지 않거나 고리면 빈 배열 (음수 간선 그래프에는 E 가 없다)", () => {
    expect(pathTo([null, 0, 0, 1], 4)).toEqual([]);
    expect(pathTo([null, 0, null, 1], 2)).toEqual([]);
    expect(pathTo([null, 2, 1], 1)).toEqual([]);
    expect(pathTo([null, 0, 0, 1], 3)).toEqual([0, 1, 3]);
  });
});

describe("CASE-052 음수 간선: 꺼낸 순간 확정", () => {
  it("확정 순서 A B D C, C->B 는 확정이라 못 고쳐 B 2, D 3 (실제 B 1, D 2)", () => {
    const f = dijkstraFrames("negative", "ko");
    expect(f).toHaveLength(10);
    expect(stageLabel(f[8].state)).toBe("skip C->B 1 | -");
    expect(f[9].state.order).toEqual([0, 1, 3, 2]);
    expect(stageLabel(f[9].state)).toBe("end 0 2 4 3 | true 0 1 4 2");
  });

  it("코드 줄 번호는 코드 배열 안", () => {
    for (const sc of ["basic", "bfsVs", "negative"] as const)
      for (const fr of dijkstraFrames(sc, "ko"))
        if (fr.line !== undefined) {
          expect(fr.line).toBeGreaterThanOrEqual(1);
          expect(fr.line).toBeLessThanOrEqual(CODE[sc].length);
        }
  });
});

describe("다익스트라 장면 배치", () => {
  it("큐 칸이 그림 안에 들고, 무게 상자가 정점과 겹치지 않고, 글자가 칸에 든다", () => {
    expect(pqX(PQ_MAX - 1) + PQ_CELL).toBeLessThan(VIEW_W - 4);
    // 큐 항목 "(11,E)" (13px 고정폭)
    expect(textW("(11,E)", 13)).toBeLessThan(PQ_CELL - 4);
    for (const [a, b] of W_EDGES) {
      const x = (NODE_POS[a].x + NODE_POS[b].x) / 2;
      const y = (NODE_POS[a].y + NODE_POS[b].y) / 2;
      for (const p of NODE_POS)
        expect(Math.hypot(p.x - x, p.y - y)).toBeGreaterThan(18 + W_BOX_W / 2);
    }
    for (const loc of ["ko", "en"] as const) {
      const t = SCENE_TEXT[loc];
      expect(STRIP_LABEL_X + textW(t.pq, 12)).toBeLessThan(STRIP_X - 4);
      expect(STRIP_LABEL_X + textW(t.djRow, 12)).toBeLessThan(96 - 4);
      expect(STRIP_LABEL_X + textW(t.pathLine(t.djRow, "A C B D E", 4, 11), 12)).toBeLessThan(
        VIEW_W - 4,
      );
      expect(STRIP_LABEL_X + textW(`${t.truth} A 0, B 1, C 4, D 2`, 12)).toBeLessThan(VIEW_W - 4);
    }
  });
});
