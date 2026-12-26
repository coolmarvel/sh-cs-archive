import { describe, expect, it } from "vitest";
import { below, restartDelay, type RateLimit } from "./frames";

const EMPTY: RateLimit = { begin: null, num: 0 };
const run = (times: number[], from = EMPTY) =>
  times.reduce<{ rl: RateLimit; ok: boolean[] }>(
    (acc, t) => {
      const { rl, ok } = below(acc.rl, t);
      return { rl, ok: [...acc.ok, ok] };
    },
    { rl: from, ok: [] },
  );

describe("시작 횟수 제한 (OS-010)", () => {
  it("10초 안의 여섯 번째 시작부터 거절한다", () => {
    expect(run([0, 1, 2, 3, 4, 5, 7]).ok).toEqual([true, true, true, true, true, false, false]);
  });

  it("창은 첫 시작에서 열리고 거절된 시도로 늘어나지 않는다. 10초를 넘겨야 새 창이다", () => {
    const { rl } = run([0, 1, 2, 3, 4, 5, 9]);
    expect(rl.begin).toBe(0);
    expect(below(rl, 10).ok).toBe(false);
    expect(below(rl, 10.1)).toEqual({ rl: { begin: 10.1, num: 1 }, ok: true });
  });

  it("쉬는 시간은 10, 20, 40, 80, 160초로 늘고 그다음은 160초다", () => {
    const delays = [1, 2, 3, 4, 5, 6, 7].map((n) => Math.round(restartDelay(n, 10, 4, 160)));
    expect(delays).toEqual([10, 20, 40, 80, 160, 160, 160]);
  });

  it("그렇게 쉬면 10초 창에 두 번도 들어가지 않는다", () => {
    let t = 0;
    const times = [0, ...[1, 2, 3, 4, 5].map((n) => (t += restartDelay(n, 10.1, 4, 160)))];
    expect(run(times).ok.every(Boolean)).toBe(true);
    expect(run(times).rl.num).toBe(1);
  });
});
