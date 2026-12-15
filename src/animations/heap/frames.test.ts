import { describe, expect, it } from "vitest";
import { CODE, heapFrames, left, parent, type HeapScenario } from "./frames";
import { SCENARIO_LABELS, stageLabel, takenText, varsText } from "./heap-demo";
import {
  ARRAY_Y,
  CELL_W,
  CHIP,
  cellX,
  chipWidth,
  INDEX_Y,
  LEVEL_Y,
  NODE_R,
  nodeAt,
  VARS_Y,
  VIEW_H,
  VIEW_W,
} from "./layout";

const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);
const SCENARIOS: HeapScenario[] = ["offer", "poll", "heapify"];
const labels = (sc: HeapScenario) => heapFrames(sc, "ko").map((f) => stageLabel(f.state));
const isHeap = (a: readonly number[]) => a.every((v, i) => i === 0 || a[parent(i)] <= v);

describe("CASE-069 넣기(offer)", () => {
  it("[1,3,2,7,4,5] 에 0: 인덱스 6 에 붙이고 부모 2, 0 과 차례로 바꿔 뿌리로", () => {
    expect(labels("offer")).toEqual([
      "start | [1,3,2,7,4,5] n=6 | k=- other=- | -",
      "append | [1,3,2,7,4,5,0] n=7 | k=6 other=- | -",
      "compare | [1,3,2,7,4,5,0] n=7 | k=6 other=2 | -",
      "swap | [1,3,0,7,4,5,2] n=7 | k=2 other=- | -",
      "compare | [1,3,0,7,4,5,2] n=7 | k=2 other=0 | -",
      "swap | [0,3,1,7,4,5,2] n=7 | k=0 other=- | -",
      "root | [0,3,1,7,4,5,2] n=7 | k=0 other=- | -",
      "end | [0,3,1,7,4,5,2] n=7 | k=- other=- | -",
    ]);
  });
});

describe("CASE-070 꺼내기(poll)", () => {
  it("[1,3,2,7,4,5,6] 에서 1 을 꺼내고 6 을 뿌리로, 작은 자식 2, 5 와 바꿔 [2,3,5,7,4,6]", () => {
    expect(labels("poll")).toEqual([
      "start | [1,3,2,7,4,5,6] n=7 | k=- other=- | -",
      "take | [1,3,2,7,4,5,6] n=7 | k=0 other=- | 1",
      "move | [6,3,2,7,4,5] n=6 | k=0 other=- | 1",
      "choose | [6,3,2,7,4,5] n=6 | k=0 other=2 | 1",
      "swap | [2,3,6,7,4,5] n=6 | k=2 other=- | 1",
      "choose | [2,3,6,7,4,5] n=6 | k=2 other=5 | 1",
      "swap | [2,3,5,7,4,6] n=6 | k=5 other=- | 1",
      "leaf | [2,3,5,7,4,6] n=6 | k=5 other=- | 1",
      "end | [2,3,5,7,4,6] n=6 | k=- other=- | 1",
    ]);
    const f = heapFrames("poll", "ko");
    expect(f[3].state.cands).toEqual([1, 2]);
    expect(f[5].state.cands).toEqual([5]);
  });
});

describe("CASE-071 한꺼번에 만들기(heapify)", () => {
  it("[9,4,7,1,8,2,6] 을 i = 2, 1, 0 순서로 내려 [1,4,2,9,8,7,6]", () => {
    expect(labels("heapify")).toEqual([
      "start | [9,4,7,1,8,2,6] n=7 | k=- other=- | -",
      "loop | [9,4,7,1,8,2,6] n=7 | k=2 other=- | -",
      "choose | [9,4,7,1,8,2,6] n=7 | k=2 other=5 | -",
      "swap | [9,4,2,1,8,7,6] n=7 | k=5 other=- | -",
      "loop | [9,4,2,1,8,7,6] n=7 | k=1 other=- | -",
      "choose | [9,4,2,1,8,7,6] n=7 | k=1 other=3 | -",
      "swap | [9,1,2,4,8,7,6] n=7 | k=3 other=- | -",
      "loop | [9,1,2,4,8,7,6] n=7 | k=0 other=- | -",
      "choose | [9,1,2,4,8,7,6] n=7 | k=0 other=1 | -",
      "swap | [1,9,2,4,8,7,6] n=7 | k=1 other=- | -",
      "choose | [1,9,2,4,8,7,6] n=7 | k=1 other=3 | -",
      "swap | [1,4,2,9,8,7,6] n=7 | k=3 other=- | -",
      "end | [1,4,2,9,8,7,6] n=7 | k=- other=- | -",
    ]);
    expect(heapFrames("heapify", "en").map((f) => f.state.i)).toEqual([
      null,
      2,
      2,
      2,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      null,
    ]);
  });
});

describe("코드 줄과 결과", () => {
  it("단계의 줄 번호가 그 일을 하는 코드 줄을 가리킨다", () => {
    const want: Record<string, RegExp> = {
      append: /a\[n\] = x/,
      compare: /a\[p\] <= a\[k\]/,
      swap: /swap\(/,
      root: /while \(k > 0\)/,
      take: /min = a\[0\]/,
      move: /a\[0\] = a\[--n\]/,
      choose: /c\+\+/,
      stay: /a\[k\] <= a\[c\]/,
      leaf: /while \(2 \* k \+ 1 < n\)/,
      loop: /for \(int i = n \/ 2 - 1/,
    };
    for (const sc of SCENARIOS)
      for (const f of heapFrames(sc, "ko")) {
        expect(f.line).toBeGreaterThanOrEqual(1);
        expect(f.line!).toBeLessThanOrEqual(CODE[sc].length);
        const re = want[f.state.event];
        if (re) expect(CODE[sc][f.line! - 1], `${sc} ${f.state.event}`).toMatch(re);
      }
  });
  it("끝 배열은 힙이고, 두 언어의 단계 수가 같다", () => {
    for (const sc of SCENARIOS) {
      const ko = heapFrames(sc, "ko");
      const en = heapFrames(sc, "en");
      expect(ko.length).toBe(en.length);
      const last = ko.at(-1)!.state;
      expect(isHeap(last.a.slice(0, last.n))).toBe(true);
      expect(left(0)).toBe(1);
    }
  });
});

describe("힙 장면 배치 (400)", () => {
  it("마디, 칸 번호, 배열, 칩, 변수 줄이 그림 안에 있고 겹치지 않는다", () => {
    for (let i = 0; i < 7; i++) {
      const p = nodeAt(i);
      expect(p.x - NODE_R - 4 - textW(String(i), 11)).toBeGreaterThan(4);
      expect(p.x + NODE_R).toBeLessThan(VIEW_W - 4);
      for (let j = i + 1; j < 7; j++) {
        const q = nodeAt(j);
        // 이웃 마디와 그 칸 번호 글자가 닿지 않는다
        if (p.y === q.y)
          expect(q.x - NODE_R - 4 - textW(String(j), 11)).toBeGreaterThan(p.x + NODE_R + 4);
      }
    }
    expect(LEVEL_Y[0] - NODE_R).toBeGreaterThan(CHIP.y + CHIP.h - 12);
    expect(LEVEL_Y[2] + NODE_R).toBeLessThan(ARRAY_Y - 12);
    for (const loc of ["ko", "en"] as const)
      for (const sc of SCENARIOS)
        for (const f of heapFrames(sc, loc)) {
          const s = f.state;
          expect(cellX(s.cap, 0)).toBeGreaterThanOrEqual(8);
          expect(cellX(s.cap, s.cap - 1) + CELL_W).toBeLessThanOrEqual(VIEW_W - 8);
          expect(textW(varsText(s), 13)).toBeLessThan(VIEW_W - 16);
          const taken = takenText(s, loc);
          if (taken) {
            const right = CHIP.x + chipWidth(taken);
            // 칩은 뿌리 마디 왼쪽에 끝난다
            expect(right).toBeLessThan(nodeAt(0).x - NODE_R - 4 - textW("0", 11) - 6);
          }
          for (const v of s.a) expect(textW(String(v), 16)).toBeLessThan(NODE_R * 2 - 6);
        }
    expect(INDEX_Y).toBeLessThan(VARS_Y - 16);
    expect(VARS_Y).toBeLessThanOrEqual(VIEW_H - 8);
    for (const loc of ["ko", "en"] as const)
      for (const sc of SCENARIOS) expect(SCENARIO_LABELS[loc][sc].length).toBeGreaterThan(2);
  });
});
