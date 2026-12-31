import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import { BIG, SIDE, formula, input, pairs, scenarios, shrinking, type OwnState } from "./frames";

const sums = (k: number) => scenarios("ko")[k].frames.map((f) => formula(f.state));

suite("이어진 반복과 겹친 반복 (CASE-853)", () => {
  it("이어지면 더하고 겹치면 곱한다", () => {
    expect(sums(0)).toEqual(["8", "8 + 8 = 16", "16 + 16 = 32", "n + n = 2n"]);
    expect(sums(1)).toEqual(["6", "6 + 6 = 12", "6 × 6 = 36", "12 × 12 = 144", "n × n = n²"]);
  });

  it("한 장씩 줄어드는 반복은 모든 짝의 수이고, 두 배로 늘리면 네 배를 넘는다", () => {
    expect(sums(2)).toEqual([
      "5",
      "5 + 4 = 9",
      "5 + 4 + 3 + 2 + 1 = 15",
      "(36 - 6) ÷ 2 = 15",
      "(144 - 12) ÷ 2 = 66",
      "n(n - 1) ÷ 2",
    ]);
    for (const n of [2, SIDE, BIG, 100]) {
      let met = 0;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) met++;
      expect([pairs(n), shrinking(n, n - 1)]).toEqual([met, met]);
    }
    expect(pairs(BIG) / pairs(SIDE)).toBeCloseTo(4.4);
  });
});

suite("직접 입력 (CASE-853)", () => {
  it("바깥 반복 한 번에 한 단계이고 끝의 걸음은 두 수의 곱이다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [rows, cells] = values as [number, number];
      let steps = 0;
      for (let i = 0; i < rows; i++) for (let j = 0; j < cells; j++) steps++;
      expect(frames.length, label).toBe(rows + 2);
      expect(formula(frames.at(-1)!.state as OwnState), label).toBe(
        `${rows} × ${cells} = ${steps}`,
      );
      expect(frames.at(-1)!.caption, label).toContain(`= ${rows + cells} 걸음`);
    }
  });
});
