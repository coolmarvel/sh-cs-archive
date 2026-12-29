import { describe, expect, it } from "vitest";
import { describe as say, scenarios, type AskState, type LogState } from "./frames";
import { Pair } from "./pair";

const [log, start, ask] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const logs = (list: typeof log) => list as LogState[];
const cell = (s: LogState, where: "primary" | "standby", i: number) => s[where].cells[i]?.label;

describe("스트리밍 복제 장면", () => {
  it("로그가 건너가 다시 되기 전에는 대기 서버의 값이 그대로다", () => {
    expect(logs(log).map((s) => cell(s, "primary", 1))).toEqual([
      "100",
      "100",
      "70",
      "70",
      "70",
      "70",
    ]);
    expect(logs(log).map((s) => cell(s, "standby", 0))).toEqual([
      "A=100",
      "A=100",
      "A=100",
      "A=100",
      "A=70",
      "A=70",
    ]);
    expect(logs(log).map((s) => cell(s, "standby", 1))).toEqual([
      "100",
      "100",
      "100",
      "100",
      "100",
      "70",
    ]);
    expect(logs(log)[4].records.map((r) => r.reach)).toEqual([
      "replayed",
      "replayed",
      "replayed",
      "received",
    ]);
  });

  it("베끼는 사이에 바뀐 사본도 그때부터의 로그를 다시 하면 맞는다", () => {
    const sums = logs(start).map((s) => s.standby.note?.text ?? null);
    expect(sums).toEqual([
      null,
      null,
      null,
      "A + B = 180",
      "A + B = 180",
      "A + B = 150",
      "A + B = 140",
    ]);
    for (const s of logs(start).filter((s) => s.records.every((r) => r.reach === "replayed")))
      if (s.records.length) expect(s.standby.note).toEqual(s.primary.note);
  });

  it("고치는 일은 주 서버만 받고, 대기 서버는 로그로만 바뀐다", () => {
    const states = ask as AskState[];
    for (const s of states)
      for (const a of s.asks)
        expect(a.result === "write").toBe(a.to === "primary" && a.text !== "A?");
    states.slice(1).forEach((s, i) => {
      if (s.standby !== states[i].standby) expect(s.shipping).toBe(true);
    });
    expect(states.at(-1)).toMatchObject({ primary: 20, standby: 20 });
  });

  it("위치는 고친 기록 72바이트와 확정 기록 40바이트로 센다", () => {
    const pair = new Pair({ A: 1 }).change("A", 2).commit().change("A", 3);
    expect([0, 1, 2, 3].map((n) => pair.position(n))).toEqual([1000, 1072, 1112, 1184]);
    expect(pair.primary()).toEqual({ pages: { A: 3 }, reads: { A: 2 }, open: true });
  });

  it("말로 옮긴 상태", () => {
    expect(say(log[4])).toContain("대기 서버 페이지 A=70, 읽으면 100");
    expect(say(ask[4])).toContain("standby 에 A=20: 거절");
  });
});
