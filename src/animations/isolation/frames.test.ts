import { describe, expect, it } from "vitest";
import {
  ISO_TEXT,
  LEVELS,
  LEVEL_NAME,
  isolationFrames,
  snapshotText,
  type IsoLevel,
  type IsoScenario,
} from "./frames";
import { SCENARIO_LABELS, chipW, hasChip, stageLabel, tableCells, textW } from "./isolation-demo";
import { MAX_ROWS, MAX_TABLE_ROWS, NARROW, PAD, WIDE } from "./layout";

const run = (sc: IsoScenario, lv: IsoLevel) =>
  isolationFrames(sc, lv, "ko").map((f) => stageLabel(f.state));
const ALL = (["reread", "lost", "skew"] as const).flatMap((sc) =>
  LEVELS[sc].map((lv) => [sc, lv] as const),
);

describe("CASE-072 다시 읽기", () => {
  it("READ COMMITTED: T1 이 100, 100, 150 을 읽는다", () => {
    expect(run("reread", "rc")).toEqual([
      "A=100 | T1 idle T2 idle | -",
      "A=100 | T1 active T2 idle | T1 BEGIN; SELECT A > 100",
      "A=100(150 T2) | T1 active T2 active | T2 BEGIN; UPDATE A=150 > UPDATE 1",
      "A=100(150 T2) | T1 active T2 active | T1 SELECT A > 100",
      "A=150 | T1 active T2 committed | T2 COMMIT > COMMIT",
      "A=150 | T1 active T2 committed | T1 SELECT A > 150",
      "A=150 | T1 committed T2 committed | T1 COMMIT > COMMIT",
    ]);
  });
  it("REPEATABLE READ: 끝까지 100", () => {
    const l = run("reread", "rr");
    expect(l[5]).toBe("A=150 | T1 active T2 committed | T1 SELECT A > 100");
    expect(l).toHaveLength(7);
  });
});

describe("CASE-073 갱신 손실", () => {
  it("READ COMMITTED: 깨어난 T2 가 130 을 덮어쓴다", () => {
    expect(run("lost", "rc")).toEqual([
      "A=100 | T1 idle T2 idle | -",
      "A=100 | T1 active T2 idle | T1 BEGIN; SELECT A > 100",
      "A=100 | T1 active T2 active | T2 BEGIN; SELECT A > 100",
      "A=100(150 T1) | T1 active T2 active | T1 UPDATE A=150 > UPDATE 1",
      "A=100(150 T1) | T1 active T2 waiting | T2 UPDATE A=130 > 기다림(T1)",
      "A=150 | T1 committed T2 waiting | T1 COMMIT > COMMIT",
      "A=150(130 T2) | T1 committed T2 active | T2 (UPDATE) > UPDATE 1",
      "A=130 | T1 committed T2 committed | T2 COMMIT > COMMIT",
    ]);
  });
  it("REPEATABLE READ: 40001, ROLLBACK, 다시 해서 180", () => {
    expect(run("lost", "rr").slice(5)).toEqual([
      "A=150 | T1 committed T2 waiting | T1 COMMIT > COMMIT",
      "A=150 | T1 committed T2 aborted | T2 (UPDATE) > 40001",
      "A=150 | T1 committed T2 aborted | T2 COMMIT > ROLLBACK",
      "A=150 | T1 committed T2 active | T2 BEGIN; SELECT A > 150",
      "A=150(180 T2) | T1 committed T2 active | T2 UPDATE A=180 > UPDATE 1",
      "A=180 | T1 committed T2 committed | T2 COMMIT > COMMIT",
    ]);
  });
});

describe("CASE-074 당직 두 명", () => {
  it("REPEATABLE READ: 둘 다 빠져 당직 0명", () => {
    expect(run("skew", "rr")).toEqual([
      "kim=on lee=on | T1 idle T2 idle | -",
      "kim=on lee=on | T1 active T2 idle | T1 BEGIN; SELECT count > 2",
      "kim=on lee=on | T1 active T2 active | T2 BEGIN; SELECT count > 2",
      "kim=on(off T1) lee=on | T1 active T2 active | T1 UPDATE kim=off > UPDATE 1",
      "kim=on(off T1) lee=on(off T2) | T1 active T2 active | T2 UPDATE lee=off > UPDATE 1",
      "kim=off lee=on(off T2) | T1 committed T2 active | T1 COMMIT > COMMIT",
      "kim=off lee=off | T1 committed T2 committed | T2 COMMIT > COMMIT",
    ]);
  });
  it("SERIALIZABLE: T2 의 COMMIT 이 40001, 다시 하면 1명이라 남는다", () => {
    expect(run("skew", "ser").slice(6)).toEqual([
      "kim=off lee=on | T1 committed T2 aborted | T2 COMMIT > 40001",
      "kim=off lee=on | T1 committed T2 active | T2 BEGIN; SELECT count > 1",
      "kim=off lee=on | T1 committed T2 committed | T2 COMMIT > COMMIT",
    ]);
  });
});

describe("공통", () => {
  it("두 언어 단계 수가 같고, 줄은 단계마다 하나씩 는다", () => {
    for (const sc of ["reread", "lost", "skew"] as const)
      for (const lv of LEVELS[sc]) {
        const ko = isolationFrames(sc, lv, "ko");
        const en = isolationFrames(sc, lv, "en");
        expect(en.length).toBe(ko.length);
        ko.forEach((f, i) => expect(f.state.log.length).toBe(i));
      }
  });
});

describe("격리 수준 장면 배치 (넓은 640, 좁은 400)", () => {
  it("기록 줄, 결과 칩, 표 칸, 머리, 스냅숏 줄이 제자리에 든다", () => {
    for (const l of [WIDE, NARROW])
      for (const loc of ["ko", "en"] as const)
        for (const [sc, lv] of ALL)
          for (const f of isolationFrames(sc, lv, loc)) {
            const s = f.state;
            const tag = `${l.w} ${loc} ${sc} ${lv}`;
            expect(s.log.length, tag).toBeLessThanOrEqual(MAX_ROWS);
            expect(s.rows.length).toBeLessThanOrEqual(MAX_TABLE_ROWS);
            for (const e of s.log) {
              const stmt = textW(e.stmt, 12);
              const res = hasChip(e) ? chipW(e.result) : textW(e.result, 12);
              if (l.twoLine) {
                expect(stmt, `${tag} ${e.stmt}`).toBeLessThanOrEqual(l.laneW - 2 * PAD);
                expect(res, `${tag} ${e.result}`).toBeLessThanOrEqual(l.laneW - 2 * PAD);
              } else
                expect(stmt + res + 3 * PAD, `${tag} ${e.stmt} ${e.result}`).toBeLessThanOrEqual(
                  l.laneW,
                );
            }
            for (const row of tableCells(s))
              row.forEach((v, c) =>
                expect(textW(v, 12) + 8, `${tag} ${v}`).toBeLessThanOrEqual(l.table.cols[c]),
              );
            const t = ISO_TEXT[loc];
            [t.table.row, t.table.committed, t.table.pending, t.table.lock].forEach((h, c) =>
              expect(textW(h, 11) + 6, `${tag} ${h}`).toBeLessThanOrEqual(l.table.cols[c]),
            );
            for (const tx of [1, 2] as const) {
              expect(textW(snapshotText(s, tx, loc), 11), tag).toBeLessThanOrEqual(l.laneW);
              expect(28 + chipW(t.status[s.status[tx]]), tag).toBeLessThanOrEqual(l.laneW);
            }
            expect(12 + textW(`${t.level}: ${LEVEL_NAME[lv]}`, 13)).toBeLessThanOrEqual(l.w - 12);
          }
    for (const l of [WIDE, NARROW]) {
      expect(l.logTop + MAX_ROWS * l.rowH).toBeLessThanOrEqual(l.h);
      expect(l.table.x).toBeGreaterThanOrEqual(12);
      expect(l.lanes[1] + l.laneW).toBeLessThanOrEqual(l.w - 12);
    }
    for (const loc of ["ko", "en"] as const)
      for (const sc of ["reread", "lost", "skew"] as const)
        expect(SCENARIO_LABELS[loc][sc]).toBeTruthy();
  });
});
