import { describe, expect, it } from "vitest";
import type { Table } from "@/animations/logical-replication/row-changes";
import { BinlogPair, LIMIT } from "./binlog";
import { describe as say, scenarios } from "./frames";

const [crossing, waits, silent] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const text = (t: Table) =>
  t.rows.map((r) => `${r.id}:${r.balance}`).join(" ") + (t.note ? " +" : "");

describe("MySQL 의 복제 장면", () => {
  it("확정하면 바이너리 로그에 적히고, 릴레이 로그를 거쳐 받는 쪽 표가 바뀐다", () => {
    expect(crossing.map((s) => [s.binlog.length, s.relay.length])).toEqual([
      [0, 0],
      [0, 0],
      [1, 0],
      [1, 1],
      [1, 1],
      [2, 1],
      [2, 2],
    ]);
    expect(crossing.map((s) => text(s.source))).toEqual([
      "1:100 2:500",
      "1:100 2:500",
      "1:70 2:500",
      "1:70 2:500",
      "1:70 2:500",
      "1:70 2:500 +",
      "1:70 2:500 +",
    ]);
    expect(text(crossing[3].replica)).toBe("1:100 2:500");
    expect(text(crossing[4].replica)).toBe("1:70 2:500");
    expect(text(crossing[6].replica)).toBe(text(crossing[6].source));
  });

  it("반동기는 답이 온 뒤에야 확정을 마치고, 받는 쪽 표는 그 뒤에 바뀐다", () => {
    expect(waits.map((s) => s.app)).toEqual(["asks", "waits", "waits", "told", "told"]);
    expect(waits.map((s) => s.source.rows[0].balance)).toEqual([100, 100, 100, 70, 70]);
    expect(waits.map((s) => s.replica.rows[0].balance)).toEqual([100, 100, 100, 100, 70]);
  });

  it("한도가 지나면 비동기로 바뀌고, 돌아오면 다시 기다린다", () => {
    expect(silent.map((s) => s.mode)).toEqual(["semi", "semi", "async", "async", "async", "semi"]);
    expect(silent.map((s) => s.source.rows[0].balance)).toEqual([100, 100, 70, 70, 70, 70]);
    expect(silent[4]).toMatchObject({ only: true, replicaOn: false, relay: [] });
    expect(silent.map((s) => s.risk)).toEqual([false, false, true, true, true, false]);
    expect(text(silent[5].replica)).toBe("1:70 2:400");
    expect(silent[5].replicaOn).toBe(true);
  });

  it("모형의 규칙", () => {
    const p = new BinlogPair([[1, 100]], true).commit({ kind: "update", id: 1, balance: 70 });
    expect(() => p.answer()).toThrow();
    expect(() => p.commit({ kind: "note" })).toThrow();
    expect(p.pass(LIMIT - 1).waiting).toBe(true);
    expect(p.pass(1).waiting).toBe(false);
    expect(() => new BinlogPair([[1, 100]], false).leave().receive()).toThrow();
  });

  it("말로 옮긴 상태", () => {
    expect(say(silent[1])).toContain("앱: 기다림 / 기다린 시간 5초");
    expect(say(silent[4])).toContain(
      "계좌 1 고치기 70, 계좌 2 고치기 400 (답했지만 받는 쪽에 없음)",
    );
  });
});
