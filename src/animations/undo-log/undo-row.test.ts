import { describe, expect, it } from "vitest";
import { UndoRow } from "./undo-row";

function changed() {
  const r = new UndoRow(100, 11);
  r.keep();
  r.write(12, 80);
  r.keep();
  r.write(13, 60);
  return r;
}

describe("언두 로그의 사슬", () => {
  it("줄에는 새 값만 있고 옛 값은 새것부터 이어진다", () => {
    const r = changed();
    expect(r.row()).toEqual({ value: 60, by: 13 });
    expect(r.past()).toEqual([
      { no: 2, value: 80, by: 12 },
      { no: 1, value: 100, by: 11 },
    ]);
  });
  it("스냅숏이 오래될수록 더 거슬러 간다", () => {
    const r = changed();
    expect(r.walk(14).map((x) => x.value)).toEqual([60]);
    expect(r.walk(13).map((x) => x.value)).toEqual([60, 80]);
    expect(r.walk(12).map((x) => [x.value, x.seen])).toEqual([
      [60, false],
      [80, false],
      [100, true],
    ]);
  });
  it("나중에 적은 것부터 되살린다", () => {
    const r = changed();
    expect(r.undoOne()).toMatchObject({ value: 80, by: 12 });
    expect(r.row()).toEqual({ value: 80, by: 12 });
    r.undoOne();
    expect(r.row()).toEqual({ value: 100, by: 11 });
    expect(r.past()).toEqual([]);
    expect(() => r.undoOne()).toThrow();
  });
  it("옛 값을 적지 않고는 고칠 수 없다", () => {
    expect(() => new UndoRow(100, 11).write(12, 80)).toThrow();
  });
});
