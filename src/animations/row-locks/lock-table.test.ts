import { describe, expect, it } from "vitest";
import { CLASHES, LockTable, clash, type Mode } from "./lock-table";

const ROW: readonly Mode[] = ["FOR KEY SHARE", "FOR SHARE", "FOR NO KEY UPDATE", "FOR UPDATE"];
const TABLE = (Object.keys(CLASHES) as Mode[]).filter((m) => !ROW.includes(m));

describe("CASE-656 잠금 표", () => {
  it("부딪침은 서로 같다", () => {
    for (const modes of [ROW, TABLE])
      for (const a of modes)
        for (const b of modes) expect(clash(a, b), `${a} ${b}`).toBe(clash(b, a));
  });

  it("문서의 표 13.3: 줄 잠금은 셀수록 많이 부딪친다", () => {
    expect(ROW.map((m) => CLASHES[m].length)).toEqual([1, 2, 3, 4]);
    expect(clash("FOR KEY SHARE", "FOR NO KEY UPDATE")).toBe(false);
  });

  it("문서의 표 13.2: 읽기를 막는 표 잠금은 하나뿐이다", () => {
    expect(TABLE.map((m) => CLASHES[m].length)).toEqual([1, 2, 4, 5, 5, 6, 7, 8]);
    expect(TABLE.filter((m) => clash("ACCESS SHARE", m))).toEqual(["ACCESS EXCLUSIVE"]);
    expect(clash("SHARE", "SHARE")).toBe(false);
  });

  it("앞에서 기다리는 요청과도 견준다", () => {
    const t = new LockTable();
    expect(t.ask("T1", "t", "ACCESS SHARE")).toBe(true);
    expect(t.ask("T2", "t", "ACCESS EXCLUSIVE")).toBe(false);
    expect(t.ask("T3", "t", "ACCESS SHARE")).toBe(false);
    expect(t.blockers("T2")).toEqual(["T1"]);
    expect(t.blockers("T3")).toEqual(["T2"]);
    expect(t.release("T1")).toEqual(["T2"]);
    expect(t.release("T2")).toEqual(["T3"]);
  });

  it("물러나면 뒤에 섰던 쪽이 풀린다", () => {
    const t = new LockTable();
    t.ask("T1", "t", "ACCESS SHARE");
    t.ask("T2", "t", "ACCESS EXCLUSIVE");
    t.ask("T3", "t", "ACCESS SHARE");
    expect(t.giveUp("T2")).toEqual(["T3"]);
    expect(t.holders("t").map((a) => a.who)).toEqual(["T1", "T3"]);
  });
});
