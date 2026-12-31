import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import {
  LARGE,
  RATIO,
  SMALL,
  halvings,
  input,
  scenarios,
  type BaseState,
  type FoldState,
} from "./frames";

suite("로그: 하나가 될 때까지 (CASE-851)", () => {
  it("64 는 여섯 번 접고, 1 은 여섯 번 늘린다", () => {
    expect(halvings(64)).toEqual([64, 32, 16, 8, 4, 2, 1]);
    const up = scenarios("ko")[1].frames.at(-1)!.state as FoldState;
    expect(up.sizes).toEqual([...halvings(64)].reverse());
  });

  it("1,000 과 1,000,000 의 두 횟수와 그 비", () => {
    expect([SMALL, LARGE].map((n) => Math.log2(n).toFixed(2))).toEqual(["9.97", "19.93"]);
    expect([SMALL, LARGE].map((n) => Math.log10(n).toFixed(2))).toEqual(["3.00", "6.00"]);
    for (const n of [SMALL, LARGE, 7, 12345])
      expect(Math.log2(n) / Math.log10(n)).toBeCloseTo(RATIO);
    expect(RATIO.toFixed(2)).toBe("3.32");
    // 아홉 번 접으면 2 에 가깝고 열 번이면 1 보다 작다
    expect([SMALL / 2 ** 9, SMALL / 2 ** 10].map((n) => n.toFixed(2))).toEqual(["1.95", "0.98"]);
    expect((scenarios("ko")[2].frames.at(-1)!.state as BaseState).n).toBe(LARGE);
  });
});

suite("직접 입력 (CASE-851)", () => {
  it("접은 횟수는 로그에서 소수점 아래를 버린 수이고, 2 의 거듭제곱이면 로그 그대로다", () => {
    for (const { label, values, frames } of typed(input, "ko", 200)) {
      const [n] = values as [number];
      const { sizes } = frames.at(-1)!.state as FoldState;
      const folds = n.toString(2).length - 1;
      expect(sizes.length - 1, label).toBe(folds);
      expect(sizes.at(-1), label).toBe(1);
      const exact = 2 ** folds === n;
      expect(frames.at(-1)!.caption.includes("버린 수"), label).toBe(!exact);
    }
  });
});
