import { describe, expect, it } from "vitest";
import { BACK, FROM, REVERSED, TIES, scenarios, shortestPaths } from "./frames";
import { MAP, bfs } from "../graph-dots-and-lines/graph";

const [note, back, ties] = scenarios("ko");

describe("길 되짚기 (DSA-001)", () => {
  it("CASE-591: G 에서 되짚으면 E, B, A 이고 길은 세 걸음이다", () => {
    expect(FROM).toEqual({ B: "A", C: "A", D: "B", E: "B", F: "C", G: "E" });
    expect(BACK).toEqual(["G", "E", "B", "A"]);
    expect(back.frames.map((f) => f.state.path.length)).toEqual([1, 2, 3, 4]);
    expect(back.frames.map((f) => f.state.at)).toEqual(["G", "E", "B", "A"]);
  });

  it("한 번 적은 것은 바뀌지 않는다", () => {
    let before: Record<string, string> = {};
    for (const { state } of note.frames) {
      expect(state.from).toMatchObject(before);
      before = { ...state.from };
    }
    expect(note.frames[3].state.added).toEqual(["F"]);
  });

  it("가장 짧은 길은 셋이고, 이웃을 보는 차례를 바꾸면 다른 하나가 나온다", () => {
    expect(TIES.map((p) => p.join(""))).toEqual(["ABEG", "ACEG", "ACFG"]);
    expect(ties.frames.map((f) => f.state.path.join(""))).toEqual(["ABEG", "ACEG", "ACFG", "ABEG"]);
    expect(REVERSED.join("")).toBe("ACFG");
  });

  it("되짚은 길은 어느 두 곳 사이에서도 가장 짧은 길 가운데 하나다", () => {
    for (const a of MAP.dots) {
      const { dist } = bfs(MAP, [a]).slice(-1)[0];
      for (const b of MAP.dots) {
        const all = shortestPaths(MAP, a, b);
        expect(all.length).toBeGreaterThan(0);
        for (const p of all) expect(p.length - 1).toBe(dist[b]);
      }
    }
  });
});
