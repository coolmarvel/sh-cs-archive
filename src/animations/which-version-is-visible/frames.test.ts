import { describe, expect, it } from "vitest";
import { describe as say, note, scenarios, type PickState } from "./frames";

const [pick, after, late] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const page = (s: PickState) => s.versions.map((v) => `${v.row}${v.value} ${v.born} ${v.died ?? 0}`);
const snap = (s: PickState) => s.snap?.map((x) => `${x.id} ${x.noted}`).join(", ");
const visible = (s: PickState) =>
  s.versions.filter((v) => s.verdict[v.slot]).map((v) => `${v.row}${v.value}`);

describe("스냅숏으로 버전 고르기 장면", () => {
  it("12번이 하는 중일 때 찍은 스냅숏으로는 A 70 과 B 100 이 보인다", () => {
    expect(page(pick[0])).toEqual(["A100 11 13", "B100 11 12", "B80 12 0", "A70 13 0"]);
    expect(pick[0].snap).toBeNull();
    expect(snap(pick[1])).toBe("11 done, 12 running, 13 done, 14 later");
    expect(pick.slice(2, 6).map((s) => s.look)).toEqual([
      { slot: 0, born: "done", died: "done" },
      { slot: 1, born: "done", died: "running" },
      { slot: 2, born: "running", died: null },
      { slot: 3, born: "done", died: null },
    ]);
    expect(pick[6].verdict).toEqual({ 0: false, 1: true, 2: false, 3: true });
    expect(visible(pick[6])).toEqual(["B100", "A70"]);
  });

  it("뒤에 확정해도 스냅숏은 그대로다. 새로 찍어야 B 80 이 보인다", () => {
    expect(after[1].now[1]).toEqual({ id: 12, fate: "committed" });
    expect(snap(after[1])).toBe(snap(after[0]));
    expect(visible(after[2])).toEqual(["B100"]);
    expect(snap(after[3])).toBe("11 done, 12 done, 13 done, 14 later");
    expect(visible(after[4])).toEqual(["B80"]);
  });

  it("스냅숏을 찍은 뒤에 온 번호는 확정했더라도 보이지 않는다", () => {
    expect(late[0].now[1]).toEqual({ id: 12, fate: null });
    expect(snap(late[4])).toBe("11 done, 12 later");
    expect(late[4].now[1]).toEqual({ id: 12, fate: "committed" });
    expect(visible(late[4])).toEqual(["A100"]);
  });

  it("번호를 스냅숏에서 찾는 규칙과 말로 옮긴 상태", () => {
    const s = { limit: 14, running: [12] };
    expect([11, 12, 13, 14, 20].map((id) => note(id, s))).toEqual([
      "done",
      "running",
      "done",
      "later",
      "later",
    ]);
    expect(say(pick[6])).toContain("A 70 (넣은 13, 지운 없음) 보임");
    expect(say(pick[0])).toContain("스냅숏: 없음");
  });
});
