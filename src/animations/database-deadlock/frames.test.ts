import { describe, expect, it } from "vitest";
import { LockTable } from "../row-locks/lock-table";
import { START, ringFrom, run, scenarios } from "./frames";

const states = (n: number) => scenarios("ko")[n].frames.map((f) => f.state);

describe("CASE-660 데이터베이스의 교착 상태", () => {
  it("서로를 기다려야 고리다. 한쪽만 기다리면 고리가 아니다", () => {
    const locks = new LockTable();
    locks.ask("T1", "A", "FOR NO KEY UPDATE");
    locks.ask("T2", "B", "FOR NO KEY UPDATE");
    locks.ask("T1", "B", "FOR NO KEY UPDATE");
    expect(ringFrom(locks, "T1")).toEqual([]);
    locks.ask("T2", "A", "FOR NO KEY UPDATE");
    expect(ringFrom(locks, "T1")).toEqual(["T1", "T2"]);
  });

  it("반대 차례면 하나가 되돌려지고, 다시 하면 두 이체가 모두 남는다", () => {
    const s = states(0);
    expect(s.map((x) => x.ring.length)).toEqual([0, 0, 0, 0, 2, 2, 0, 0, 0, 0]);
    expect(s.filter((x) => x.victim).map((x) => x.victim)).toEqual(["T1"]);
    expect(s[7].rows).toMatchObject({ A: 150, B: 50 });
    expect(s.at(-1)!.rows).toMatchObject({ A: 120, B: 80 });
  });

  it("같은 차례면 고리도 되돌려진 쪽도 없이 같은 값이 된다", () => {
    const s = states(1);
    expect(s.every((x) => !x.ring.length && !x.victim)).toBe(true);
    expect(s.at(-1)!.rows).toEqual(states(0).at(-1)!.rows);
  });

  it("셋의 고리도 하나만 되돌리면 나머지 둘이 끝난다", () => {
    const s = states(2);
    expect(s[3].ring).toEqual(["T1", "T2", "T3"]);
    expect(s[2].ring).toEqual([]);
    expect(s.at(-1)!.done).toEqual(["T3", "T2"]);
    expect(s.filter((x) => x.victim)).toHaveLength(1);
  });

  it("어느 때든 확정된 잔액의 합은 그대로다", () => {
    const total = (x: Record<string, number>) => Object.values(x).reduce((a, b) => a + b, 0);
    for (const n of [0, 1]) for (const x of states(n)) expect(total(x.rows)).toBe(total(START));
  });

  it("붙든 쪽이 없으면 검사해도 찾는 것이 없다", () => {
    const [, checked] = run("lanes", ["A", "B"], [[{ who: "T1", do: "check" }]]);
    expect(checked.found).toBe(false);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([10, 7, 8]);
  });
});
