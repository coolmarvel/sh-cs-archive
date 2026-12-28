import { describe, expect, it } from "vitest";
import { START, run, scenarios, total } from "./frames";
import { Store } from "./store";

describe("CASE-636 이체를 묶기와 묶지 않기", () => {
  it("묶지 않고 끊기면 첫 문장만 남는다", () => {
    const last = run(false, "take").at(-1)!;
    expect(last.others).toEqual({ X: 10, Y: 50 });
    expect(total(last.others)).toBe(60);
    expect(last.mine).toBeNull();
  });

  it("묶고 끊기면 처음 그대로다", () => {
    const states = run(true, "take");
    expect(states[2].mine).toEqual({ X: 10, Y: 50 });
    expect(states.map((s) => s.others)).toEqual(states.map(() => START));
  });

  it("끝까지 가면 다른 접속에는 50, 50 다음에 곧바로 10, 90 이다", () => {
    const states = run(true, null);
    expect(states.map((s) => `${s.others.X}/${s.others.Y}`)).toEqual([
      "50/50",
      "50/50",
      "50/50",
      "50/50",
      "10/90",
    ]);
    expect(states[3].mine).toEqual({ X: 10, Y: 90 });
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([4, 5, 5]);
  });
});

describe("저장소 모형", () => {
  it("사진 한 장은 확정이 있어도 그대로이고, 문장마다 찍으면 바뀐다", () => {
    const db = new Store({ A: 100 });
    db.begin("T1", "first");
    db.begin("T3", "statement");
    expect([db.see("T1").A, db.see("T3").A]).toEqual([100, 100]);
    db.begin("T2");
    db.write("T2", "A", 150);
    expect([db.see("T1").A, db.see("T3").A, db.see("T2").A]).toEqual([100, 100, 150]);
    db.commit("T2");
    expect([db.see("T1").A, db.see("T3").A]).toEqual([100, 150]);
  });

  it("사진은 begin 이 아니라 첫 읽기에서 찍는다", () => {
    const db = new Store({ A: 100 });
    db.begin("T1", "first");
    db.begin("T2");
    db.write("T2", "A", 111);
    db.commit("T2");
    expect(db.see("T1").A).toBe(111);
  });

  it("남이 고친 줄은 기다리고, 사진보다 새 줄은 고칠 수 없다", () => {
    const db = new Store({ A: 100 });
    db.begin("T1", "first");
    db.begin("T2", "first");
    db.see("T1");
    db.see("T2");
    expect(db.write("T1", "A", 150)).toBe("ok");
    expect(db.write("T2", "A", 130)).toBe("wait");
    db.commit("T1");
    expect(db.write("T2", "A", 130)).toBe("conflict");
    db.rollback("T2");
    db.begin("T2", "first");
    expect(db.write("T2", "A", db.see("T2").A + 30)).toBe("ok");
    db.commit("T2");
    expect(db.committed.A).toBe(180);
  });

  it("확정 전 값까지 보는 눈", () => {
    const db = new Store({ A: 100 });
    db.begin("T1");
    db.write("T1", "A", 999);
    db.begin("T2", "dirty");
    expect(db.see("T2").A).toBe(999);
    db.rollback("T1");
    expect(db.see("T2").A).toBe(100);
  });
});
