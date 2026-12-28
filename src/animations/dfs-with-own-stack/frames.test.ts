import { describe, expect, it } from "vitest";
import { ALL, EARLY, ONE, SMALL, onePerTurn, pushAll, scenarios } from "./frames";
import { STEPS } from "../dfs-one-way-down/frames";
import { entered, walk } from "../dfs-one-way-down/walk";
import { MAP } from "../graph-dots-and-lines/graph";

const [all, one, early] = scenarios("ko");
const outs = (steps: typeof ALL) => steps.filter((s) => s.out && !s.wasted).map((s) => s.out);

describe("쌓는 곳을 직접 들고 돌기 (DSA-002)", () => {
  it("CASE-597: 이웃을 모두 쌓으면 아홉 번 쌓고, 이웃을 뒤에서부터 본 차례가 된다", () => {
    expect(all.frames.map((f) => f.state.pile.map((e) => e.id).join(""))).toEqual([
      "A",
      "BC",
      "BEF",
      "BEG",
      "BEE",
      "BEB",
      "BED",
      "BE",
      "",
    ]);
    expect(ALL.at(-1)?.pushes).toBe(MAP.lines.length + 1);
    expect(outs(ALL)).toEqual(entered(walk(MAP, "A", true)));
    expect(ALL.filter((s) => s.wasted).map((s) => s.out)).toEqual(["E", "B"]);
  });

  it("어디까지 봤나 적으면 부르기와 같은 차례이고, 많아야 곳의 수만큼 쌓는다", () => {
    for (const start of MAP.dots) {
      const steps = onePerTurn(MAP, start);
      expect(steps.at(-1)?.marked).toEqual(entered(walk(MAP, start)));
      expect(steps.at(-1)?.pushes).toBe(7);
    }
    expect(ONE.at(-1)?.marked).toEqual(entered(STEPS));
    expect(one.frames.map((f) => f.state.pile.map((e) => `${e.id}${e.seen}`).join(" "))).toEqual([
      "A0",
      "A1 B0",
      "A1 B2 D0",
      "A1 B2",
      "A1 B3 E0",
      "A1 B3 E2 C3 F2 G0",
    ]);
    expect(Math.max(...ONE.map((s) => s.pile.length))).toBe(6);
  });

  it("쌓을 때 표시하면 D 다음에 이웃 B 가 아니라 C 를 꺼낸다", () => {
    expect(outs(EARLY)).toEqual(["A", "D", "C", "B"]);
    expect(entered(walk(SMALL, "A", true))).toEqual(["A", "D", "B", "C"]);
    expect(early.frames).toHaveLength(EARLY.length);
    expect(pushAll(SMALL, "A").filter((s) => s.wasted)).not.toHaveLength(0);
  });
});
