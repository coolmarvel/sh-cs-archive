import { describe, expect, it } from "vitest";
import { NAMES } from "@/animations/bfs/frames";
import { TABLE_CELL, TABLE_X, tableX } from "@/animations/bfs/layout";
import { CODE, dfsFrames, pathFrom } from "./frames";
import { SCENE_TEXT, SCENARIO_LABELS, stageLabel } from "./dfs-demo";
import { ORDER_Y, POST_Y, STRIP_LABEL_X, STRIP_SLOTS, STRIP_X, VIEW_H, VIEW_W } from "./layout";

/** 글자 폭 어림: 한글은 글자 크기만큼, 나머지는 0.6 배 */
const textW = (s: string, px: number) =>
  [...s].reduce((w, c) => w + (/[ㄱ-힣]/.test(c) ? px : px * 0.6), 0);
const names = (vs: number[]) => vs.map((v) => NAMES[v]).join(" ");

describe("CASE-038 재귀 DFS", () => {
  it("들어간 순서 A B D C E, 끝난 순서 C E D B A, 호출 스택은 가장 깊을 때 4칸", () => {
    const f = dfsFrames("recursive", "ko");
    const end = f.at(-1)!.state;
    expect(names(end.order)).toBe("A B D C E");
    expect(names(end.post)).toBe("C E D B A");
    expect(Math.max(...f.map((x) => x.state.strip.length))).toBe(4);
    expect(end.edgeTo.map((v) => (v === null ? "-" : NAMES[v])).join("")).toBe("-ADBD");
    // 호출 스택이 바뀌는 차례
    const stacks = f
      .map((x) => names(x.state.strip))
      .filter((s, i, a) => i === 0 || s !== a[i - 1]);
    expect(stacks).toEqual([
      "",
      "A",
      "A B",
      "A B D",
      "A B D C",
      "A B D",
      "A B D E",
      "A B D",
      "A B",
      "A",
      "",
    ]);
    expect(f).toHaveLength(18);
    // A 가 마지막에 C 를 살필 때 C 는 이미 표시
    expect(stageLabel(f[15].state)).toBe("skip C | A");
  });
});

describe("CASE-039 스택 반복문 (꺼낼 때 표시, 이웃을 이름 순서로 모두 쌓기)", () => {
  it("방문 순서 A C D E B, 쌓기 6번, 두 번째 B 는 건너뛰고 edgeTo[B] 는 D 로 덮어쓴다", () => {
    const f = dfsFrames("stack", "ko");
    const end = f.at(-1)!.state;
    expect(names(end.order)).toBe("A C D E B");
    expect(f.filter((x) => x.state.event === "push")).toHaveLength(5);
    expect(f.filter((x) => x.state.event === "popSkip")).toHaveLength(1);
    expect(f.find((x) => x.state.overwritten !== null)!.state.overwritten).toBe(1);
    expect(end.edgeTo.map((v) => (v === null ? "-" : NAMES[v])).join("")).toBe("-DACD");
    expect(names(f[8].state.strip)).toBe("B B E");
    expect(stageLabel(f[7].state)).toBe("push B over | B B");
    expect(f).toHaveLength(13);
  });
});

describe("CASE-040 길 비교", () => {
  it("C 까지 DFS 는 A B D C (간선 3), BFS 는 A C (간선 1)", () => {
    const f = dfsFrames("path", "en");
    const walk = f.filter((x) => x.state.event === "walk").map((x) => names(x.state.strip));
    expect(walk).toEqual(["C", "D C", "B D C", "A B D C"]);
    expect(names(pathFrom(f[0].state.edgeTo, 2))).toBe("A B D C");
    expect(stageLabel(f.at(-2)!.state)).toBe("bfs path A C");
    expect(names(pathFrom(f.at(-1)!.state.bfsEdgeTo!, 4))).toBe("A B D E");
    expect(names(pathFrom(f[0].state.edgeTo, 4))).toBe("A B D E");
  });

  it("코드 줄 번호는 코드 배열 안", () => {
    for (const sc of ["recursive", "stack", "path"] as const)
      for (const fr of dfsFrames(sc, "ko"))
        if (fr.line !== undefined) {
          expect(fr.line).toBeGreaterThanOrEqual(1);
          expect(fr.line).toBeLessThanOrEqual(CODE[sc].length);
        }
  });
});

describe("DFS 장면 배치", () => {
  it("띠 이름, 표, 아래 두 줄이 그림 안에 든다", () => {
    for (const loc of ["ko", "en"] as const) {
      const t = SCENE_TEXT[loc];
      for (const s of Object.values(t.strip))
        expect(STRIP_LABEL_X + textW(s, 12)).toBeLessThan(STRIP_X - 6);
      expect(STRIP_LABEL_X + textW(`${t.order} A B D C E`, 12)).toBeLessThan(VIEW_W - 8);
      for (const s of Object.values(SCENARIO_LABELS[loc])) expect(textW(s, 13)).toBeLessThan(140);
    }
    expect(STRIP_SLOTS).toBeGreaterThanOrEqual(4);
    expect(tableX(4) + TABLE_CELL).toBeLessThan(VIEW_W - 8);
    expect(TABLE_X).toBe(STRIP_X);
    expect(ORDER_Y).toBeLessThan(POST_Y);
    expect(POST_Y + 4).toBeLessThan(VIEW_H);
  });
});
