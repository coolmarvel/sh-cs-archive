import { describe, expect, it } from "vitest";
import {
  btreeFrames,
  checkTree,
  childIndex,
  CODE,
  height,
  leavesInOrder,
  levels,
  startTree,
  treeText,
} from "./frames";
import { infoLines, QUERY, SCENE_TEXT, stageLabel } from "./btree-demo";
import {
  INFO_Y,
  K_H,
  K_W,
  LABEL_X,
  layoutTree,
  leafYFor,
  LEVEL_GAP,
  QUERY_Y,
  VIEW_W,
} from "./layout";

/** 글자 폭 어림: 한글은 글자 크기만큼, 나머지는 0.6 배 */
const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);

describe("B+트리 기본", () => {
  it("시작 트리는 높이 2, 리프 깊이가 같고 키가 정렬돼 있다", () => {
    const t = startTree();
    expect(checkTree(t)).toBe(true);
    expect(height(t)).toBe(2);
    expect(treeText(t)).toBe("[12 21 30] / [3 7] [12 18] [21 25] [30 34 40]");
  });
  it("자식 위치: key[i-1] <= x < key[i], 같으면 오른쪽", () => {
    expect([3, 12, 20, 21, 25, 30, 99].map((x) => childIndex([12, 21, 30], x))).toEqual([
      0, 1, 1, 2, 2, 3, 3,
    ]);
  });
});

describe("CASE-053 찾기", () => {
  it("25: 뿌리에서 12, 21 을 지나 30 에서 멈추고 셋째 리프 [21 25] 에서 찾는다. 노드 2개, 7단계", () => {
    const f = btreeFrames("search", "ko");
    expect(f).toHaveLength(7);
    expect(f.map((x) => stageLabel(x.state))).toEqual([
      "start | reads 1 | -",
      "compare 12 | reads 1 | -",
      "compare 21 | reads 1 | -",
      "compare 30 | reads 1 | -",
      "read [21 25] | reads 2 | -",
      "found | reads 2 | 25",
      "end | reads 2 | 25",
    ]);
  });
});

describe("CASE-054 범위 읽기", () => {
  it("18 이상 30 이하: 리프 [12 18] 로 내려가 리프 연결로 두 리프를 더 읽고 34 에서 멈춘다. 노드 4개, 키 6개", () => {
    const f = btreeFrames("range", "en");
    const labels = f.map((x) => stageLabel(x.state));
    expect(labels).toContain("read [12 18] | reads 2 | -");
    expect(labels).toContain("next [21 25] | reads 3 | 18");
    expect(labels).toContain("next [30 34 40] | reads 4 | 18 21 25");
    expect(labels.at(-2)).toBe("stop 34 | reads 4 | 18 21 25 30");
    const end = f.at(-1)!.state;
    expect([end.reads, end.seen, end.result]).toEqual([4, 6, [18, 21, 25, 30]]);
    expect(f).toHaveLength(12);
  });
});

describe("CASE-055 넣기와 쪼개기", () => {
  it("27 은 그대로 들어가고, 36 은 리프와 뿌리를 차례로 쪼개 높이가 3 이 된다", () => {
    const f = btreeFrames("insert", "ko");
    const labels = f.map((x) => stageLabel(x.state));
    expect(labels[2]).toBe("fits | [12 21 30] / [3 7] [12 18] [21 25 27] [30 34 40]");
    expect(labels).toContain("overflow | [12 21 30] / [3 7] [12 18] [21 25 27] [30 34 36 40]");
    expect(labels).toContain("split | [12 21 30] / [3 7] [12 18] [21 25 27] [30 34] [36 40]");
    expect(labels).toContain("insert | [12 21 30 36] / [3 7] [12 18] [21 25 27] [30 34] [36 40]");
    expect(labels).toContain("up | [12 21] [36] / [3 7] [12 18] [21 25 27] [30 34] [36 40]");
    const end = f.at(-1)!.state;
    expect(treeText(end.tree)).toBe(
      "[30] / [12 21] [36] / [3 7] [12 18] [21 25 27] [30 34] [36 40]",
    );
    expect(height(end.tree)).toBe(3);
    expect(checkTree(end.tree)).toBe(true);
    // 쪼개는 중간을 빼면 트리 모양이 늘 맞다
    for (const fr of f)
      if (!["split", "up"].includes(fr.state.event) && fr.state.overflow === null)
        expect(checkTree(fr.state.tree)).toBe(true);
    expect(f).toHaveLength(13);
    // 뿌리를 쪼개는 동안에도 리프 연결은 끊기지 않는다: 첫 리프 쪼개기 뒤로 리프 5개
    const firstSplit = f.findIndex((x) => x.state.event === "split");
    for (const fr of f.slice(firstSplit)) expect(leavesInOrder(fr.state.tree)).toHaveLength(5);
    // 안쪽 노드를 쪼갠 순간: 왼쪽 [12 21] 은 자식 3개, 오른쪽 [30 36] 은 자식 2개(30 은 다음 단계에 위로)
    const inner = f.find(
      (x) => x.state.event === "split" && !x.state.tree.nodes[x.state.current!].leaf,
    )!.state;
    const left = inner.tree.nodes[inner.current!];
    const right = inner.tree.nodes[inner.fresh[0]];
    expect([left.keys, left.children.length, right.keys, right.children.length]).toEqual([
      [12, 21],
      3,
      [30, 36],
      2,
    ]);
  });
});

describe("코드와 배치", () => {
  it("코드 줄 번호는 코드 배열 안", () => {
    for (const sc of ["search", "range", "insert"] as const)
      for (const fr of btreeFrames(sc, "ko"))
        if (fr.line !== undefined) {
          expect(fr.line).toBeGreaterThanOrEqual(1);
          expect(fr.line).toBeLessThanOrEqual(CODE[sc].length);
        }
  });

  it("어느 단계에서도 노드가 그림 안에 있고 같은 줄 노드끼리 겹치지 않으며 키 글자가 칸에 든다", () => {
    for (const sc of ["search", "range", "insert"] as const) {
      const frames = btreeFrames(sc, "ko");
      const maxH = Math.max(...frames.map((f) => height(f.state.tree)));
      const leafY = leafYFor(maxH);
      // 가장 높은 트리의 뿌리 위가 질의 글자 아래, 리프 아래가 정보 글자 위
      expect(leafY - (maxH - 1) * LEVEL_GAP).toBeGreaterThan(QUERY_Y + 8);
      expect(leafY + K_H).toBeLessThan(INFO_Y - 14);
      for (const fr of frames) {
        const t = fr.state.tree;
        const pos = layoutTree(t, leafY);
        for (const row of levels(t)) {
          const boxes = row.map((id) => pos.get(id)!).sort((a, b) => a.x - b.x);
          boxes.forEach((b, i) => {
            expect(b.x).toBeGreaterThanOrEqual(4);
            expect(b.x + b.w).toBeLessThanOrEqual(VIEW_W - 4);
            if (i > 0) expect(b.x).toBeGreaterThanOrEqual(boxes[i - 1].x + boxes[i - 1].w + 8);
          });
        }
        for (const n of t.nodes)
          for (const k of n.keys) expect(textW(String(k), 13)).toBeLessThan(K_W - 4);
        expect(K_H).toBeGreaterThan(13 + 6);
      }
    }
  });

  it("위 질의 줄과 아래 두 줄은 그림 폭 안", () => {
    for (const q of Object.values(QUERY)) expect(LABEL_X + textW(q, 12)).toBeLessThan(VIEW_W - 4);
    for (const loc of ["ko", "en"] as const) {
      expect(SCENE_TEXT[loc].reads.length).toBeGreaterThan(0);
      for (const sc of ["search", "range", "insert"] as const)
        for (const fr of btreeFrames(sc, loc))
          for (const line of infoLines(fr.state, loc))
            expect(LABEL_X + textW(line, 12)).toBeLessThan(VIEW_W - 4);
    }
  });
});
