import { describe, expect, it } from "vitest";
import { describe as say, scenarios, type RecordState } from "./frames";

const [commit, undo, first] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const fate = (s: RecordState) => s.fates.find((f) => f.id === 12)!.fate;
const seen = (s: RecordState) => s.rows.map((r) => s.seen[r.slot] ?? null);
const page = (s: RecordState) => s.rows.map((r) => `${r.name}${r.value} ${r.born}`);

describe("확정은 한 곳에 적는다 장면", () => {
  it("확정은 상태표의 칸 하나만 바꾸고, 줄은 그대로다", () => {
    expect(commit.map(fate)).toEqual(["running", "running", "committed", "committed"]);
    expect(new Set(commit.map((s) => page(s).join())).size).toBe(1);
    expect(page(commit[0])).toEqual(["A10 12", "B20 12", "C30 12", "D40 12"]);
    expect(commit[2].table).toBe("changed");
  });

  it("확정하기 전에는 하나도 안 보이고, 확정한 뒤에는 모두 보인다", () => {
    expect(seen(commit[1])).toEqual([false, false, false, false]);
    expect(seen(commit[3])).toEqual([true, true, true, true]);
    // 하는 중인지는 스냅숏이 알려 주고, 끝난 번호만 상태표에서 찾는다
    expect(commit[1].table).toBeNull();
    expect(commit[3].table).toBe("asked");
  });

  it("되돌려도 줄은 남아 있고, 아무에게도 보이지 않는다", () => {
    expect(undo.map(fate)).toEqual(["running", "aborted", "aborted", "aborted"]);
    expect(page(undo[3])).toEqual(page(undo[0]));
    expect(seen(undo[2])).toEqual([false, false, false, false]);
  });

  it("처음 읽는 쪽이 표시를 남기면 다음 쪽은 상태표를 찾지 않는다", () => {
    const marks = (s: RecordState) => s.rows.map((r) => r.mark);
    expect(marks(first[0])).toEqual([null, null, null, null]);
    expect(first[1].table).toBe("asked");
    expect(marks(first[2])).toEqual(["committed", null, null, null]);
    expect(marks(first[3])).toEqual(["committed", "committed", "committed", "committed"]);
    expect(first[4].actor).toEqual({ who: "T3", doing: "reads" });
    expect(first[4].table).toBeNull();
    expect(seen(first[4])).toEqual([true, true, true, true]);
  });

  it("말로 옮긴 상태", () => {
    expect(say(first[2])).toContain("A 10 표시 확정 보임, B 20,");
    expect(say(undo[2])).toContain("12 되돌림");
  });
});
