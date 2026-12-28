import { describe, expect, it } from "vitest";
import { BOTH, run } from "./deposit";
import { scenarios } from "./frames";

const states = (i: number) => scenarios("ko")[i].frames.map((f) => f.state);

describe("CASE-640 갱신 손실", () => {
  it("읽고 셈해서 쓰면 130 이 되어 50 이 사라진다", () => {
    expect(states(0).at(-1)).toMatchObject({ a: 130, lost: 50 });
    expect(states(0).map((s) => s.a)).toEqual([100, 100, 100, 100, 100, 150, 150, 130]);
  });

  it("처음 스냅숏만 보는 수준에서는 늦은 쪽이 실패하고, 다시 하면 180 이다", () => {
    const all = states(1);
    expect(all[6].sides.T2.phase).toBe("failed");
    expect(all[6].a).toBe(150);
    expect(all.at(-1)).toMatchObject({ a: BOTH, lost: 0 });
  });

  it("겹치지 않으면 아무 일도 없다", () => {
    const last = run(false, [
      { who: "T1", do: "read" },
      { who: "T1", do: "write" },
      { who: "T1", do: "commit" },
      { who: "T2", do: "read" },
      { who: "T2", do: "write" },
      { who: "T2", do: "commit" },
    ]).at(-1)!;
    expect(last).toMatchObject({ a: 180, lost: 0 });
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([8, 10]);
  });
});
