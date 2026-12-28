import { describe, expect, it } from "vitest";
import {
  Server,
  describe as say,
  scenarios,
  type AnswerState,
  type NoFlushState,
  type Who,
} from "./frames";

const all = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const waits = all[0] as AnswerState[];
const leaves = all[1] as AnswerState[];
const none = all[2] as NoFlushState[];
const by = (s: AnswerState, state: string) =>
  s.txs.filter((t) => t.state === state).map((t) => t.who);
const kept = (s: AnswerState) => s.txs.filter((t) => t.record === "disk").map((t) => t.who);

describe("비동기 확정 장면", () => {
  it("기다리면 답을 받은 것은 늘 디스크에 있다", () => {
    for (const s of waits) for (const w of by(s, "told")) expect(kept(s)).toContain(w);
    expect(by(waits[4], "silent")).toEqual(["T2"]);
    expect(by(waits[4], "betrayed")).toEqual([]);
  });

  it("기다리지 않으면 답을 받고도 사라지는 것이 있다", () => {
    expect(by(leaves[2], "told")).toEqual(["T1", "T2", "T3", "T4"]);
    expect(kept(leaves[2])).toEqual(["T1", "T2"]);
    expect(by(leaves[4], "betrayed")).toEqual(["T3", "T4"]);
  });

  it("어디서 꺼져도 남는 것은 앞에서부터 이어진 것이다", () => {
    const order: Who[] = ["T1", "T2", "T3", "T4"];
    for (let flushed = 0; flushed <= 4; flushed += 1) {
      const db = new Server(order, false);
      order.slice(0, flushed).forEach((w) => db.commit(w));
      if (flushed) db.flush();
      order.slice(flushed).forEach((w) => db.commit(w));
      expect(kept(db.powerOff().powerOn().view())).toEqual(order.slice(0, flushed));
    }
  });

  it("내리기를 끄면 합이 어긋난 채 로그도 없다", () => {
    const sum = (s: NoFlushState) => Number(s.disk.A) + Number(s.disk.B);
    expect(none.map(sum)).toEqual([200, 230, 230, 230]);
    expect(none.at(-1)!.disk.log).toBeNull();
    expect(none.at(-1)!.broken).toBe(true);
  });

  it("말로 옮긴 상태", () => {
    expect(say(leaves[4])).toContain("T3 답을 받았는데 없음, 기록 없음");
    expect(say(none[3])).toBe(
      "운영체제의 메모리: 로그 없음, A 없음, B 없음 / 저장 장치: 로그 없음, A 100, B 130 / 어긋남",
    );
  });
});
