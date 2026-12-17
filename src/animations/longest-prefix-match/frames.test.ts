import { describe, expect, it } from "vitest";
import { LAPTOP, TABLE, describe as say, matches, scenarios, shared } from "./frames";

const [longer, last, tie] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

/** 본문의 lookup 반복문: 맞는 줄 가운데 가장 긴 줄, 길이가 같으면 메트릭이 작은 줄 */
const lookup = (table: typeof TABLE, dst: string) =>
  table
    .filter((r) => matches(r, dst))
    .sort((a, b) => b.len - a.len || (a.metric ?? 0) - (b.metric ?? 0))[0].id;

describe("가장 긴 접두사 (NET-006)", () => {
  it("장면이 고른 줄은 계산으로 고른 줄과 같다", () => {
    const won = (states: typeof longer) => states.at(-1)!.rows.find((r) => r.status === "win")!.id;
    expect(won(longer)).toBe(lookup(TABLE, "10.20.30.77"));
    expect(won(last)).toBe(lookup(TABLE, "203.0.113.20"));
    expect(won(tie)).toBe(lookup(LAPTOP, "203.0.113.20"));
    expect(lookup(TABLE, "192.168.0.30")).toBe("lan");
    expect(lookup(TABLE, "203.0.113.9")).toBe("host");
  });

  it("10.20.30.77: 셋이 맞고 /26 이 이겨 R2 로", () => {
    expect(say(longer[3])).toBe(
      "to 10.20.30.77 | match: 0.0.0.0/0, 10.20.0.0/16, 10.20.30.64/26 | miss: 192.168.0.0/24, 203.0.113.9/32",
    );
    expect(say(longer.at(-1)!)).toContain(
      "lost: 0.0.0.0/0, 10.20.0.0/16 | chosen 10.20.30.64/26 -> R2",
    );
  });

  it("203.0.113.20 과 203.0.113.9/32 는 앞 27비트까지 같다", () => {
    expect(shared(TABLE[4], "203.0.113.20")).toBe(27);
    expect([1, 2, 3].map((i) => shared(TABLE[i], "203.0.113.20"))).toEqual([0, 0, 4]);
    expect([3, 4].map((i) => shared(TABLE[i], "10.20.30.77"))).toEqual([0, 0]);
    expect(say(last.at(-1)!)).toContain("chosen 0.0.0.0/0 -> R");
  });

  it("길이가 같을 때만 메트릭을 본다", () => {
    expect(tie.map((s) => s.metrics)).toEqual([false, false, false, true, true, true, true]);
    expect(say(tie[5])).toMatch(/chosen 0\.0\.0\.0\/0 metric 100 -> wired$/);
    expect(say(tie.at(-1)!)).toMatch(/-> wired \| sent$/);
  });
});
