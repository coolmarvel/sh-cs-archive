import { describe, expect, it } from "vitest";
import { scenarios, waits } from "./frames";

const [refused, silent] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("연결이 안 될 때 (NET-001)", () => {
  it("커널 문서의 기본값으로 마지막 SYN 은 67초, 포기는 131초, 다시 보낸 횟수는 10", () => {
    const all = waits();
    const times = all.map((_, i) => all.slice(0, i + 1).reduce((a, b) => a + b, 0));
    expect(times).toEqual([1, 2, 3, 4, 5, 7, 11, 19, 35, 67, 131]);
    expect(silent.at(-3)).toMatchObject({ elapsed: 67, sent: 11, verdict: null });
    expect(silent.at(-2)).toMatchObject({ elapsed: 131, sent: 11, verdict: null });
    expect(silent.at(-1)).toMatchObject({ elapsed: 131, sent: 11, verdict: "timeout" });
  });

  it("벽돌의 길이를 더하면 지난 시간이다", () => {
    for (const s of silent)
      expect(s.bricks.reduce((a, b) => a + b.seconds * b.times, 0)).toBe(s.elapsed ?? 0);
    expect(silent.at(-1)!.bricks.map((b) => b.seconds * b.times)).toEqual([5, 2, 4, 8, 16, 32, 64]);
  });

  it("듣는 앱이 없으면 RST 가 오고 시간이 흐르지 않는다", () => {
    expect(refused.map((s) => s.packet?.flags ?? null)).toEqual([null, "SYN", "RST", null]);
    expect(refused.at(-1)).toMatchObject({ elapsed: 0, verdict: "refused" });
  });
});
