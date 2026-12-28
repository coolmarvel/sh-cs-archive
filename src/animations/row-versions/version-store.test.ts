import { describe, expect, it } from "vitest";
import { VersionStore } from "./version-store";

/** 11번이 A, B, C, D 를 100 으로 넣고 확정한 표 */
function start() {
  const db = new VersionStore(11);
  const first = db.begin();
  for (const row of ["A", "B", "C", "D"]) db.insert(first, row, 100);
  db.commit(first);
  return db;
}
const brief = (db: VersionStore) =>
  db.versions().map((v) => `${v.row} ${v.value} ${v.born} ${v.died ?? 0}`);

describe("버전을 남기는 표", () => {
  it("고치면 옛 버전에 지운 번호가 적히고 새 버전이 하나 는다", () => {
    const db = start();
    const t = db.begin();
    db.update(t, "A", 70);
    expect(brief(db)).toEqual([
      "A 100 11 12",
      "B 100 11 0",
      "C 100 11 0",
      "D 100 11 0",
      "A 70 12 0",
    ]);
    expect(db.read("A", db.snapshot())?.value).toBe(100);
    expect(db.read("A", db.snapshot(t))?.value).toBe(70);
    db.commit(t);
    expect(db.read("A", db.snapshot())?.value).toBe(70);
  });

  it("되돌리면 버전은 그대로이고 옛 버전이 다시 보인다. 다음에 고치는 쪽이 지운 번호를 덮는다", () => {
    const db = start();
    const t = db.begin();
    db.update(t, "A", 999);
    const before = brief(db);
    db.abort(t);
    expect(brief(db)).toEqual(before);
    expect(db.read("A", db.snapshot())?.value).toBe(100);
    db.update(db.begin(), "A", 60);
    expect(brief(db).filter((x) => x.startsWith("A"))).toEqual([
      "A 100 11 13",
      "A 999 12 0",
      "A 60 13 0",
    ]);
  });

  // 실험 c2 와 같은 차례: 먼저 번호를 받은 쪽이 아직 하는 중일 때 찍은 스냅숏
  it("스냅숏은 그때 하는 중이던 번호를 기억하고, 나중에 확정해도 바뀌지 않는다", () => {
    const db = start();
    const t2 = db.begin(); // 12
    db.update(t2, "B", 80);
    const t1 = db.begin(); // 13
    db.update(t1, "A", 70);
    const t3 = db.begin(); // 14
    db.update(t3, "C", 50);
    db.commit(t1);
    const old = db.snapshot();
    expect(old).toEqual({ limit: 14, running: [12], me: undefined });
    db.commit(t2);
    db.abort(t3);
    const values = (snap = old) => ["A", "B", "C", "D"].map((r) => db.read(r, snap)?.value);
    expect(values()).toEqual([70, 100, 100, 100]);
    expect(db.snapshot()).toEqual({ limit: 15, running: [], me: undefined });
    expect(values(db.snapshot())).toEqual([70, 80, 100, 100]);
  });

  it("지운 줄은 지운 쪽이 끝난 뒤에 찍은 스냅숏에서만 사라진다", () => {
    const db = start();
    const t = db.begin();
    db.remove(t, "A");
    const during = db.snapshot();
    db.commit(t);
    expect(db.read("A", during)?.value).toBe(100);
    expect(db.read("A", db.snapshot())).toBeNull();
    expect(brief(db)[0]).toBe("A 100 11 12");
  });

  it("끝난 번호를 다시 끝내거나 없는 번호를 물으면 오류다", () => {
    const db = start();
    expect(() => db.commit(11)).toThrow();
    expect(() => db.fate(99)).toThrow();
  });
});
