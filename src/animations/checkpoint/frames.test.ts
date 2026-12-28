import { describe, expect, it } from "vitest";
import {
  CHANGES,
  Database,
  describe as say,
  rate,
  scenarios,
  type OneState,
  type RateState,
} from "./frames";

const all = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const [once, meanwhile] = all as OneState[][];
const often = all[2] as RateState[];

/** 지금 꺼졌다고 치고, 디스크에 있는 것만으로 되살린다 */
function recover(s: OneState, from = s.redo) {
  const pages = Object.fromEntries(s.pages.map((p) => [p.name, p.disk]));
  for (const r of s.log.slice(from)) if (r.page) pages[r.page] = r.value!;
  return pages;
}
const memory = (s: OneState) => Object.fromEntries(s.pages.map((p) => [p.name, p.memory]));

describe("체크포인트 장면", () => {
  it("어느 단계에서 꺼져도 '다시 할 곳' 부터 다시 하면 메모리의 값이 되살아난다", () => {
    for (const s of [...once, ...meanwhile]) expect(recover(s)).toEqual(memory(s));
  });

  it("다시 할 곳은 끝날 때 시작한 자리로 옮겨 간다", () => {
    expect(once.map((s) => s.redo)).toEqual([0, 0, 0, 0, 3]);
    expect(once.map((s) => s.noted)).toEqual([null, 3, 3, 3, null]);
    expect(meanwhile.map((s) => s.redo)).toEqual([0, 0, 0, 3, 3]);
    expect(once[4].log.at(-1)!.kind).toBe("checkpoint");
  });

  it("끝난 자리를 적으면 그 사이에 바뀐 C 를 잃는다", () => {
    const end = meanwhile[3];
    expect(recover(end, 5).C).toBe("100");
    expect(recover(end, 3).C).toBe("90");
    expect(end.pages.find((p) => p.name === "C")).toMatchObject({ memory: "90", disk: "100" });
  });

  it("시작한 자리를 적기 전에 내린 페이지로도, 적은 뒤에 내린 페이지로도 되살아난다", () => {
    const db = new Database({ A: "1", B: "1" }).change("T1", "A", "2").begin();
    db.change("T2", "A", "3").write("A").finish();
    expect(db.recovered()).toEqual(["3", "1"]);
  });

  it("자주 하면 내리는 페이지가 늘고, 드물게 하면 다시 할 기록이 는다", () => {
    const last = often[5].rows;
    expect(last.map((r) => r.written)).toEqual([6, 3]);
    const left = (s: RateState) => s.rows.map((r) => s.changes.length - r.done);
    expect(often.map(left)).toEqual([
      [0, 0],
      [4, 4],
      [0, 4],
      [0, 8],
      [4, 12],
      [0, 0],
    ]);
    expect(new Set(CHANGES).size).toBe(3);
    expect(rate(4, 12, 8)).toMatchObject({ written: 4, left: 4 });
  });

  it("말로 옮긴 상태", () => {
    expect(say(once[1])).toContain("시작한 자리 3번째 기록 뒤 / 체크포인트 하는 중");
    expect(say(often[4])).toContain(
      "12개마다: 변경 12, 내린 페이지 0, 지금 꺼지면 다시 할 기록 12",
    );
  });
});
