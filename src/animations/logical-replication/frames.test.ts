import { describe, expect, it } from "vitest";
import { describe as say, scenarios } from "./frames";
import { RowChanges, type Table } from "./row-changes";

const [only, conflict, columns] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const text = (t: Table) => t.rows.map((r) => `${r.id}:${r.balance}`).join(" ");

describe("논리 복제 장면", () => {
  it("확정한 뒤에야 줄의 변경이 생기고, 반영한 뒤에 두 표가 같아진다", () => {
    expect(only.map((s) => s.queue.length)).toEqual([0, 0, 1, 0, 0]);
    expect(only.map((s) => text(s.receiver))).toEqual([
      "1:100 2:500",
      "1:100 2:500",
      "1:100 2:500",
      "1:100 2:500",
      "1:70 2:500",
    ]);
  });

  it("같은 키가 이미 있으면 멈추고 뒤의 변경도 기다린다", () => {
    expect(conflict.map((s) => s.stuck)).toEqual([false, false, true, true, false, false]);
    expect(conflict[3].queue.map((c) => c.id)).toEqual([3, 1]);
    expect(text(conflict[3].receiver)).toBe("1:100 2:500 3:10");
    expect(text(conflict[5].receiver)).toBe(text(conflict[5].sender));
  });

  it("열이 없으면 멈추고, 더하면 이어진다", () => {
    expect(columns.map((s) => [s.sender.note, s.receiver.note, s.stuck])).toEqual([
      [false, false, false],
      [true, false, false],
      [true, false, true],
      [true, true, false],
      [true, true, false],
    ]);
    expect(columns[4].receiver.rows[2]).toMatchObject({ id: 3, note: "급여", look: "applied" });
  });

  it("받는 쪽에 먼저 열을 더하면 멈추지 않고, 없는 줄을 고치는 변경은 건너뛴다", () => {
    const first = new RowChanges([[1, 100]]).addNote("receiver");
    expect(first.write({ kind: "update", id: 1, balance: 70 }).send()).toBe("applied");
    const gone = new RowChanges([[1, 100]]).removeThere(1);
    expect(gone.write({ kind: "update", id: 1, balance: 70 }).send()).toBe("missing");
    expect(gone.queue).toEqual([]);
  });

  it("말로 옮긴 상태", () => {
    expect(say(conflict[3])).toContain("보낼 변경: 계좌 3 넣기 90, 계좌 1 고치기 70");
    expect(say(columns[4])).toContain("건너온 변경: 계좌 3 넣기 90");
  });
});
