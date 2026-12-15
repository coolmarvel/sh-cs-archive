import { describe, expect, it } from "vitest";
import { CODE, SORT_TEXT, listText, sortFrames, type SortState } from "./frames";
import {
  CALL_H,
  CALL_STEP,
  CALL_Y,
  FINGER_Y,
  J_Y,
  LEGEND_BOX,
  LEGEND_Y,
  MARGIN,
  VIEW_H,
  VIEW_W,
} from "./layout";
import { LEGEND, countText, legendPositions, rangeText, textW } from "./sorting-demo";

const arr = (s: SortState) => listText(s.a);

describe("병합 정렬과 퀵 정렬 프레임", () => {
  it("CASE-084 병합 정렬: 쓰기 16번, 비교 11번, 같은 5 는 왼쪽(5a) 먼저", () => {
    const f = sortFrames("merge", "ko");
    expect(f).toHaveLength(18);
    expect(f.map((x) => arr(x.state))).toEqual([
      "5a 8 2 5b 9 3",
      "5a 2 2 5b 9 3",
      "5a 2 8 5b 9 3",
      "2 2 8 5b 9 3",
      "2 5a 8 5b 9 3",
      "2 5a 8 5b 9 3",
      "2 5a 8 5b 3 3",
      "2 5a 8 5b 3 9",
      "2 5a 8 3 3 9",
      "2 5a 8 3 5b 9",
      "2 5a 8 3 5b 9",
      "2 5a 8 3 5b 9",
      "2 3 8 3 5b 9",
      "2 3 5a 3 5b 9",
      "2 3 5a 5b 5b 9",
      "2 3 5a 5b 8 9",
      "2 3 5a 5b 8 9",
      "2 3 5a 5b 8 9",
    ]);
    expect(f.map((x) => x.state.compares)).toEqual([
      0, 1, 1, 2, 3, 3, 4, 4, 5, 6, 6, 7, 8, 9, 10, 11, 11, 11,
    ]);
    // 합치기 범위 (lo, mid, hi) 와 손가락 (쓴 뒤의 i, j)
    expect(
      f
        .slice(1, 17)
        .map(
          (x) =>
            `${x.state.lo},${x.state.mid},${x.state.hi} k${x.state.k} i${x.state.i} j${x.state.j}`,
        ),
    ).toEqual([
      "1,2,3 k1 i1 j3",
      "1,2,3 k2 i2 j3",
      "0,1,3 k0 i0 j2",
      "0,1,3 k1 i1 j2",
      "0,1,3 k2 i1 j3",
      "4,5,6 k4 i4 j6",
      "4,5,6 k5 i5 j6",
      "3,4,6 k3 i3 j5",
      "3,4,6 k4 i4 j5",
      "3,4,6 k5 i4 j6",
      "0,3,6 k0 i1 j3",
      "0,3,6 k1 i1 j4",
      "0,3,6 k2 i2 j4",
      "0,3,6 k3 i2 j5",
      "0,3,6 k4 i3 j5",
      "0,3,6 k5 i3 j6",
    ]);
    // 13번 단계: 5b 와 5a 가 같아 왼쪽, 코드 9번 줄(else)
    expect(f[13].line).toBe(14);
    expect(f[13].state.note).toContain("같다");
    expect(f[1].line).toBe(12);
    expect(f[2].line).toBe(10);
    expect(f[5].line).toBe(8);
    // 살아 있는 호출: merge(1, 2, 3) 은 sort [0,6) > [0,3) > [1,3) 안, 마지막 합치기는 바깥 호출 하나
    expect(f[1].state.calls).toEqual([
      [0, 6],
      [0, 3],
      [1, 3],
    ]);
    expect(f[16].state.calls).toEqual([[0, 6]]);
    expect(f[17].state.calls).toEqual([]);
    expect(f[13].state.written).toEqual([0, 1, 2]);
    expect(f[13].state.aux!.map((x) => (x ? `${x.v}${x.tag}` : "-")).join(" ")).toBe(
      "2 5a 8 3 5b 9",
    );
  });

  it("CASE-085 퀵 정렬(Lomuto): 분할 셋, 비교 9번, 5b 가 5a 앞으로", () => {
    const f = sortFrames("quick", "ko");
    expect(f).toHaveLength(14);
    expect(f.map((x) => arr(x.state))).toEqual([
      "5a 8 2 5b 9 3",
      "5a 8 2 5b 9 3",
      "5a 8 2 5b 9 3",
      "2 8 5a 5b 9 3",
      "2 8 5a 5b 9 3",
      "2 8 5a 5b 9 3",
      "2 3 5a 5b 9 8",
      "2 3 5a 5b 9 8",
      "2 3 5a 5b 9 8",
      "2 3 5a 5b 9 8",
      "2 3 5a 5b 8 9",
      "2 3 5a 5b 8 9",
      "2 3 5b 5a 8 9",
      "2 3 5b 5a 8 9",
    ]);
    expect(f.map((x) => x.state.compares)).toEqual([0, 1, 2, 3, 4, 5, 5, 6, 7, 8, 8, 9, 9, 9]);
    expect(f.map((x) => x.state.depth)).toEqual([0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3]);
    expect(
      f
        .slice(1, 13)
        .map(
          (x) => `${x.state.lo},${x.state.hi} i${x.state.i} j${x.state.j ?? "-"} p${x.state.pivot}`,
        ),
    ).toEqual([
      "0,6 i0 j0 p5",
      "0,6 i0 j1 p5",
      "0,6 i1 j2 p5",
      "0,6 i1 j3 p5",
      "0,6 i1 j4 p5",
      "0,6 i1 j- p1",
      "2,6 i3 j2 p5",
      "2,6 i4 j3 p5",
      "2,6 i4 j4 p5",
      "2,6 i4 j- p4",
      "2,4 i2 j2 p3",
      "2,4 i2 j- p2",
    ]);
    // 7, 8 번은 i == j 라 제자리 바꾸기: 바꾼 칸 없음
    expect(f[3].state.swapped).toEqual([0, 2]);
    expect(f[7].state.swapped).toBeNull();
    expect(f[8].state.swapped).toBeNull();
    expect(f[12].state.swapped).toEqual([2, 3]);
    expect(f.map((x) => x.line ?? 0)).toEqual([0, 6, 6, 7, 6, 6, 11, 7, 7, 6, 11, 6, 11, 0]);
    // 기준 옆에 하나만 남은 쪽은 기준을 놓는 단계에서 바로 제자리
    expect([...f[6].state.placed].sort()).toEqual([0, 1]);
    expect([...f[10].state.placed].sort()).toEqual([0, 1, 4, 5]);
    expect([...f[12].state.placed].sort()).toEqual([0, 1, 2, 3, 4, 5]);
    expect(f[11].state.calls).toEqual([
      [0, 6],
      [2, 6],
      [2, 4],
    ]);
    expect([...f[13].state.placed].sort()).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("CASE-086 이미 정렬된 입력: 분할 다섯, 비교 15번, 깊이 5", () => {
    const f = sortFrames("sorted", "ko");
    expect(f).toHaveLength(7);
    expect(f.map((x) => x.state.compares)).toEqual([0, 5, 9, 12, 14, 15, 15]);
    expect(f.map((x) => x.state.depth)).toEqual([0, 1, 2, 3, 4, 5, 5]);
    expect(f.slice(1, 6).map((x) => `${x.state.lo},${x.state.hi} p${x.state.pivot}`)).toEqual([
      "0,6 p5",
      "0,5 p4",
      "0,4 p3",
      "0,3 p2",
      "0,2 p1",
    ]);
    expect(f.every((x) => arr(x.state) === "1 2 3 4 5 6")).toBe(true);
    expect(f[6].caption).toContain("6 x 5 / 2");
    // 호출 구간이 계단처럼 한 칸씩 줄며 다섯 층까지 쌓인다
    expect(f[5].state.calls).toEqual([
      [0, 6],
      [0, 5],
      [0, 4],
      [0, 3],
      [0, 2],
    ]);
  });

  it("두 언어의 단계 수와 코드 줄", () => {
    for (const sc of ["merge", "quick", "sorted"] as const) {
      expect(sortFrames(sc, "en").length).toBe(sortFrames(sc, "ko").length);
      for (const f of sortFrames(sc, "en")) {
        if (f.line !== undefined) {
          expect(f.line).toBeGreaterThanOrEqual(1);
          expect(f.line).toBeLessThanOrEqual(CODE[sc].length);
        }
      }
    }
    expect(SORT_TEXT.en.note.left("5b", "5a", true)).toBe(
      "5b equals 5a: take the left one (stable)",
    );
  });

  it("배치: 범례, 맨 위 두 글자, 호출 막대가 그림 안에서 겹치지 않는다", () => {
    for (const locale of ["ko", "en"] as const) {
      for (const kind of ["merge", "quick"] as const) {
        const texts = LEGEND[locale][kind].map(([, t]) => t);
        const xs = legendPositions(texts);
        const end = xs[xs.length - 1] + LEGEND_BOX + 6 + textW(texts[texts.length - 1], 11);
        expect(end, `${locale} ${kind}`).toBeLessThanOrEqual(VIEW_W - MARGIN);
      }
      for (const sc of ["merge", "quick", "sorted"] as const) {
        for (const f of sortFrames(sc, locale)) {
          const left = textW(rangeText(f.state), 13);
          const right = textW(countText(f.state, locale), 13);
          expect(MARGIN + left + 12 + right, `${sc} ${rangeText(f.state)}`).toBeLessThanOrEqual(
            VIEW_W - MARGIN,
          );
          const top = CALL_Y[sc === "merge" ? "merge" : "quick"];
          const bottom = top + (f.state.calls.length - 1) * CALL_STEP + CALL_H;
          expect(top).toBeGreaterThan(sc === "merge" ? FINGER_Y + 4 : J_Y + 4);
          expect(bottom, `${sc} calls`).toBeLessThan(LEGEND_Y - LEGEND_BOX - 4);
        }
      }
    }
    expect(LEGEND_Y).toBeLessThan(VIEW_H);
    // 코드 패널은 좁은 재생기에서도 접히지 않게 한 줄 38자 이하
    for (const lines of Object.values(CODE)) {
      for (const line of lines) expect(line.length, line).toBeLessThanOrEqual(38);
    }
  });
});
