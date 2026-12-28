import { describe as suite, expect, it } from "vitest";
import { scenarios } from "./frames";
import { PostTable } from "./post-table";

suite("색인을 건드리지 않는 고치기", () => {
  const all = scenarios("ko");
  const at = (s: number, i: number) => all[s].frames[i].state;

  it("색인에 없는 열은 네 번을 고쳐도 항목이 그대로다", () => {
    for (const f of all[0].frames) {
      expect(f.state.ids).toEqual([{ key: "7", slot: 1 }]);
      expect(f.state.titles).toEqual([{ key: "봄", slot: 1 }]);
    }
    expect(at(0, 2).path).toEqual([1, 2]);
    expect(at(0, 3).wrote).toEqual([3]);
    expect(at(0, 4).slots.map((s) => s?.kind === "version" && s.next)).toEqual([2, 3, 4, null]);
  });

  it("정리하면 첫 자리에 안내만 남고 사이가 비며, 빈자리를 다시 쓴다", () => {
    expect(at(0, 5).slots.map((s) => s?.kind ?? null)).toEqual(["note", null, null, "version"]);
    expect(at(0, 5).slots[0]).toEqual({ kind: "note", to: 4 });
    expect(at(0, 6).wrote).toEqual([2]);
    expect(at(0, 6).slots[1]).toMatchObject({ visits: 14, dead: false });
  });

  it("색인에 있는 열은 같은 페이지에 들어가도 두 색인에 모두 적는다", () => {
    expect(at(1, 1).slots[0]).toMatchObject({ dead: true, next: null });
    expect(at(1, 3).ids.map((e) => e.slot)).toEqual([1, 2]);
    expect(at(1, 3).titles).toEqual([
      { key: "봄", slot: 1 },
      { key: "여름", slot: 2 },
    ]);
    expect(at(1, 4).ids).toEqual([{ key: "7", slot: 2 }]);
    expect(at(1, 4).slots.map((s) => s?.kind ?? null)).toEqual([null, "version", null, null]);
  });

  it("자리가 없으면 다음 페이지로 가고 두 색인에 적는다. 비워 두었으면 그대로다", () => {
    expect(at(2, 1).wrote).toEqual([5]);
    expect(at(2, 2).ids.map((e) => e.slot)).toEqual([1, 5]);
    expect(at(2, 2).titles.map((e) => e.slot)).toEqual([1, 5]);
    expect(at(2, 4).wrote).toEqual([4]);
    expect(at(2, 4).ids).toHaveLength(1);
  });

  it("다시 정리해도 안내는 색인이 가리키는 자리에 하나만 남는다", () => {
    const t = new PostTable("봄", 0, [null, null, null]);
    for (let i = 1; i <= 3; i++) t.update({ visits: i });
    t.tidy();
    for (let i = 4; i <= 5; i++) t.update({ visits: i });
    expect(t.path()).toEqual([1, 4, 2, 3]);
    t.tidy();
    expect(t.path()).toEqual([1, 3]);
    expect(t.view().slots.map((s) => s?.kind ?? null)).toEqual(["note", null, "version", null]);
  });
});
