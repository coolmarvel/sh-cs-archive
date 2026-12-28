import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const states = (n: number) => scenarios("ko")[n].frames.map((f) => f.state);

describe("CASE-656 줄 잠금", () => {
  it("읽기는 기다리지 않고 확정된 값을 본다", () => {
    const s = states(0)[2];
    expect(s.read).toEqual({ who: "T2", key: "A", value: 100 });
    expect(s.held.A).toEqual({ who: "T1", draft: 70 });
    expect(s.line.A).toEqual([]);
  });

  it("다른 줄은 곧바로 붙들고, 같은 줄은 기다린다", () => {
    expect(states(0)[3].held.B?.who).toBe("T3");
    expect(states(0)[4].line.A).toEqual([{ who: "T2", by: 50 }]);
    expect(states(0)[4].rows.B).toBe(110);
  });

  it("기다린 뒤에는 새로 확정된 값에서 셈한다", () => {
    expect(states(0)[5]).toMatchObject({
      rows: { A: 70 },
      held: { A: { who: "T2", draft: null } },
    });
    expect(states(0)[6].held.A).toEqual({ who: "T2", draft: 120 });
    expect(states(0).at(-1)!.rows).toEqual({ A: 120, B: 110 });
  });

  it("줄은 하나씩 줄어든다", () => {
    expect(states(1).map((s) => s.line.A.length)).toEqual([0, 0, 1, 2, 3, 2, 1, 0, 0]);
    expect(states(1).at(-1)!.rows.A).toBe(100 - 30 + 50 + 10 - 20);
  });

  it("되돌리면 두 줄이 함께 풀리고 원래 값에서 셈한다", () => {
    const [before, after] = states(2).slice(4, 6);
    expect([before.held.A?.who, before.held.B?.who]).toEqual(["T1", "T1"]);
    expect([after.held.A?.who, after.held.B?.who]).toEqual(["T3", "T2"]);
    expect(after.rows).toEqual({ A: 100, B: 100 });
    expect(states(2).at(-1)!.rows).toEqual({ A: 110, B: 150 });
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([8, 9, 8]);
  });
});
