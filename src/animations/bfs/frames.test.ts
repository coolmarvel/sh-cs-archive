import { describe, expect, it } from "vitest";
import {
  CODE,
  GRID_COLS,
  GRID_GOAL,
  GRID_ROWS,
  LATE_CODE,
  NAMES,
  bfsFrames,
  cellName,
  gridAdjacency,
  isWall,
} from "./frames";
import { SCENE_TEXT, stageLabel } from "./bfs-demo";
import {
  GRAPH_H,
  GRID_CELL,
  GRID_QUEUE_Y,
  GRID_X,
  GRID_Y,
  LEGEND_X,
  NODE_POS,
  NODE_R,
  QUEUE_SLOTS,
  TABLE_ROW,
  TABLE_Y,
  VIEW_W,
  tableX,
  TABLE_CELL,
  GRAPH_QUEUE_Y,
  QUEUE_H,
} from "./layout";

/** 글자 폭 어림: 한글은 글자 크기만큼, 나머지는 0.6 배 */
const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

describe("CASE-007 BFS 기본: 간선 A-B, A-C, B-D, C-D, D-E, 시작 A", () => {
  const frames = bfsFrames("basic", "ko");
  const last = frames.at(-1)!.state;

  it("방문 순서 A, B, C, D, E 와 거리, edgeTo", () => {
    expect(last.order.map((v) => NAMES[v])).toEqual(["A", "B", "C", "D", "E"]);
    expect(last.dist).toEqual([0, 1, 1, 2, 3]);
    expect(last.edgeTo.map((v) => (v === null ? null : NAMES[v]))).toEqual([
      null,
      "A",
      "A",
      "B",
      "D",
    ]);
    expect(frames).toHaveLength(17);
  });

  it("각 정점은 큐에 한 번만: offer 5번, D 는 B 에서 넣고 C 에서는 건너뛴다", () => {
    expect(last.offers).toBe(5);
    for (const f of frames) expect(new Set(f.state.queue).size).toBe(f.state.queue.length);
    const dSkip = frames.find(
      (f) => f.state.event === "skip" && f.state.current === 2 && f.state.checking === 3,
    );
    expect(dSkip).toBeDefined();
  });

  it("큐 안의 거리는 줄지 않고, 서로 다른 거리는 많아야 두 가지", () => {
    for (const f of frames) {
      const d = f.state.queue.map((v) => f.state.dist[v]!);
      for (let i = 1; i < d.length; i++) expect(d[i]).toBeGreaterThanOrEqual(d[i - 1]);
      if (d.length) expect(d.at(-1)! - d[0]).toBeLessThanOrEqual(1);
    }
  });

  it("코드 줄: 시작 4, 꺼냄 6, 건너뜀 8, 넣음 12, 끝 16 (코드 길이 안)", () => {
    const lines = new Set(frames.map((f) => f.line));
    expect([...lines].sort((a, b) => a! - b!)).toEqual([4, 6, 8, 12, 16]);
    for (const f of frames) expect(f.line!).toBeLessThanOrEqual(CODE.length);
    expect(stageLabel(last)).toBe("order A B C D E");
  });
});

describe("CASE-032 꺼낼 때 표시하면 D 와 E 가 큐에 두 번씩 들어간다", () => {
  const frames = bfsFrames("late", "ko");
  const last = frames.at(-1)!.state;

  it("큐 [A] [B,C] [C,D] [D,D] [D,E] [E,E] [E] [], 꺼낸 순서 A B C D D E E, offer 7번", () => {
    const afterPoll = frames
      .filter(
        (f) => f.state.event === "init" || f.state.event === "poll" || f.state.event === "again",
      )
      .map((f, k, all) => {
        // 꺼낸 정점의 이웃까지 다 본 뒤의 큐: 다음 꺼냄 단계 직전 프레임
        const idx = frames.indexOf(all[k + 1] ?? frames.at(-1)!);
        return frames[idx - 1].state.queue.map((v) => NAMES[v]).join("");
      });
    expect(afterPoll).toEqual(["A", "BC", "CD", "DD", "DE", "EE", "E", ""]);
    expect(last.order.map((v) => NAMES[v])).toEqual(["A", "B", "C", "D", "D", "E", "E"]);
    expect(last.offers).toBe(7);
    const again = frames.filter((f) => f.state.event === "again");
    expect(again.map((f) => NAMES[f.state.current!])).toEqual(["D", "E"]);
    expect(frames.find((f) => f.caption.includes("또 들어간다"))).toBeDefined();
    for (const f of frames) expect(f.line!).toBeLessThanOrEqual(LATE_CODE.length);
  });
});

describe("CASE-033 격자 미로 최단 경로", () => {
  const frames = bfsFrames("grid", "en");
  const last = frames.at(-1)!.state;

  it("걸을 수 있는 14칸이 모두 한 번씩 큐에, G 까지 7걸음, 거리 표와 경로", () => {
    const open = Array.from({ length: GRID_ROWS * GRID_COLS }, (_, c) => c).filter(
      (c) => !isWall(c),
    );
    expect(open).toHaveLength(14);
    expect(last.offers).toBe(14);
    expect(last.dist[GRID_GOAL]).toBe(7);
    const table = Array.from({ length: GRID_ROWS }, (_, r) =>
      Array.from({ length: GRID_COLS }, (_, c) => last.dist[r * GRID_COLS + c] ?? "#").join(" "),
    );
    expect(table).toEqual(["0 1 2 3 #", "1 # # 4 #", "2 # 6 5 6", "3 4 5 # 7"]);
    const path = frames.find((f) => f.state.event === "path")!.state.path!;
    expect(path.map(cellName)).toEqual(["0,0", "0,1", "0,2", "0,3", "1,3", "2,3", "2,4", "3,4"]);
    const adj = gridAdjacency();
    for (let i = 1; i < path.length; i++) expect(adj[path[i - 1]]).toContain(path[i]);
    expect(Math.max(...frames.map((f) => f.state.queue.length))).toBe(2);
    expect(frames).toHaveLength(17);
  });
});

describe("BFS 장면 배치", () => {
  it("큐 띠가 가장 긴 큐를 담고, 그래프와 표, 미로와 범례가 그림 안에 든다", () => {
    for (const sc of ["basic", "late", "grid"] as const) {
      const maxQ = Math.max(...bfsFrames(sc, "ko").map((f) => f.state.queue.length));
      expect(maxQ).toBeLessThanOrEqual(QUEUE_SLOTS);
    }
    for (const p of NODE_POS) {
      expect(p.x + NODE_R + 6).toBeLessThan(VIEW_W);
      expect(p.y + NODE_R + 6).toBeLessThan(GRAPH_QUEUE_Y);
    }
    expect(tableX(NAMES.length - 1) + TABLE_CELL).toBeLessThanOrEqual(VIEW_W - 8);
    expect(TABLE_Y + 4 * TABLE_ROW).toBeLessThanOrEqual(GRAPH_H);
    expect(GRAPH_QUEUE_Y + QUEUE_H + 16).toBeLessThan(TABLE_Y);
    expect(GRID_X + GRID_COLS * GRID_CELL).toBeLessThan(LEGEND_X - 12);
    expect(GRID_Y + GRID_ROWS * GRID_CELL).toBeLessThan(GRID_QUEUE_Y - 8);
    for (const loc of ["ko", "en"] as const) {
      const t = SCENE_TEXT[loc];
      for (const s of [t.start + " (0,0)", t.goal + " (3,4)", t.wall, t.number, t.pathLen(7)])
        expect(LEGEND_X + textW(s, 12)).toBeLessThan(VIEW_W - 4);
    }
  });
});
