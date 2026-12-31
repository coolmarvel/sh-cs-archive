import { describe as suite, expect, it } from "vitest";
import { typed } from "@/lib/player/typed";
import {
  CEILING,
  FROM,
  HEAVY,
  LINE_NS,
  NS,
  OURS,
  RACE_NS,
  input,
  parts,
  share,
  shareText,
  steps,
  type ShareState,
} from "./frames";

suite("빅오: 끝에 남는 항 (CASE-852)", () => {
  it("3n² + 20n + 100 의 걸음과 n² 항의 몫", () => {
    expect(NS.map((n) => steps(OURS, n))).toEqual([123, 600, 32_100, 3_020_100, 300_200_100]);
    expect(NS.map((n) => shareText(share(OURS, n)))).toEqual([
      "2%",
      "50%",
      "93%",
      "99.3%",
      "99.93%",
    ]);
    expect(parts(OURS, 100)).toEqual([30_000, 2_000, 100]);
  });

  it("4n² 은 24 까지는 넘고 25 부터는 다시 넘지 않는다", () => {
    const over = (n: number) => steps(OURS, n) > CEILING * n * n;
    for (let n = 1; n < FROM; n++) expect(over(n), String(n)).toBe(true);
    for (let n = FROM; n < 100_000; n += 7) expect(over(n), String(n)).toBe(false);
    // n² 에서 20n + 100 을 뺀 값은 25 부터 늘 0 보다 크고 계속 커진다
    expect(LINE_NS.map((n) => [steps(OURS, n), CEILING * n * n])).toEqual([
      [275, 100],
      [600, 400],
      [1_700, 1_600],
      [2_475, 2_500],
      [8_600, 10_000],
      [32_100, 40_000],
    ]);
  });

  it("100n 과 n² 은 n 이 100 일 때 같고 그 뒤로 뒤집힌다", () => {
    expect(RACE_NS.map((n) => (HEAVY * n) / (n * n))).toEqual([10, 1, 0.1, 0.01]);
  });
});

suite("직접 입력 (CASE-852)", () => {
  it("n² 항의 몫은 n 과 함께 줄지 않고, 가장 큰 계수로도 n 이 10,000 이면 90% 를 넘는다", () => {
    for (const { label, values, frames } of typed(input)) {
      const [b, c] = values as [number, number];
      const { terms, ns } = frames.at(-1)!.state as ShareState;
      expect(terms, label).toEqual([1, b, c]);
      const shares = ns.map((n) => (n * n) / (n * n + b * n + c));
      for (let i = 1; i < shares.length; i++)
        expect(shares[i], label).toBeGreaterThanOrEqual(shares[i - 1]);
      expect(shares.at(-1)! * 100, label).toBeGreaterThan(90);
    }
  });
});
