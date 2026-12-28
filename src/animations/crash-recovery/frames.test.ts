import { describe, expect, it } from "vitest";
import {
  Recovery,
  describe as say,
  redoRow,
  scenarios,
  type RedoState,
  type StampState,
  type UndoneState,
} from "./frames";

const all = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const redo = all[0] as RedoState[];
const stamp = all[1] as StampState[];
const undone = all[2] as UndoneState[];
const memory = (s: RedoState) => s.pages.map((p) => p.memory ?? "-").join(" ");

describe("되살리기 장면", () => {
  it("기록을 하나씩 다시 하면 메모리가 꺼지기 전 모습이 된다", () => {
    expect(redo.map(memory)).toEqual([
      "- - -",
      "- - -",
      "70 - -",
      "70 130 -",
      "70 130 -",
      "70 130 50",
      "70 130 50",
    ]);
    expect(redo.map((s) => s.alive)).toEqual([false, true, true, true, true, true, true]);
    // 다시 하는 동안 디스크의 페이지는 그대로다
    for (const s of redo) expect(s.pages.map((p) => p.disk)).toEqual(["100", "100", "100"]);
  });

  it("확정 기록을 읽은 뒤에야 확정으로 안다", () => {
    expect(redo.map((s) => s.committed.join())).toEqual(["", "", "", "", "T1", "T1", "T1"]);
  });

  it("LSN 이 이미 기록의 끝에 닿은 페이지는 건너뛴다", () => {
    expect(stamp.map((s) => s.pages[0].rows.length)).toEqual([3, 3, 3, 3, 3]);
    expect(stamp.at(-1)!.pages[1]).toMatchObject({ rows: [4, 5], lsn: 1144, fresh: true });
  });

  it("몇 번을 다시 해도 결과가 같다", () => {
    let page: { rows: readonly number[]; lsn: number } = { rows: [4], lsn: 900 };
    for (let i = 0; i < 3; i += 1) page = redoRow(page, 5, 1144);
    expect(page).toEqual({ rows: [4, 5], lsn: 1144 });
    // LSN 을 보지 않고 하면 같은 책이 둘이 된다
    expect([...page.rows, 5]).toEqual([4, 5, 5]);
  });

  it("도중에 또 꺼져도 처음부터 다시 하면 같은 곳에 닿는다", () => {
    const run = () =>
      new Recovery({ A: "1" }, [
        { tx: "T1", page: "A", value: "2" },
        { tx: "T1", page: "A", value: "3" },
        { tx: "T1" },
      ]).powerOn();
    run().step();
    expect(run().step().step().step().view(true).pages[0].memory).toBe("3");
  });

  it("두 데이터베이스가 다른 길로 같은 100에 닿는다", () => {
    expect(undone.at(-1)).toEqual({
      kind: "undone",
      known: true,
      postgres: "skipped",
      innodb: "restored",
    });
    expect(say(undone[3])).toBe(
      "T2 의 확정 기록 없음 / PostgreSQL 50은 건너뛰고 100을 봄 / InnoDB 100으로 되돌림",
    );
  });

  it("말로 옮긴 상태", () => {
    expect(say(redo[2])).toContain("읽는 기록 A=70");
    expect(say(stamp[2])).toContain("건너뜀");
  });
});
