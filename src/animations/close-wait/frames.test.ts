import { describe, expect, it } from "vitest";
import { Table, TIME_WAIT, scenarios } from "./frames";

const [states] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("CLOSE-WAIT 가 쌓일 때 (NET-001)", () => {
  it("왼쪽은 60초마다 비고, 오른쪽은 close 를 부를 때까지 늘기만 한다", () => {
    expect(states.map((s) => [s.clock, s.mine.length, s.theirs.length])).toEqual([
      [null, 3, 3],
      [0, 3, 3],
      [30, 3, 3],
      [60, 0, 3],
      [60, 0, 3],
      [60, 2, 5],
      [120, 0, 5],
      [120, 0, 0],
    ]);
  });

  it("경계: 59초에는 아직 남고 60초에 치운다", () => {
    const t = new Table();
    t.closeMine("a");
    t.peerCloses("b");
    t.pass(TIME_WAIT - 1);
    expect(t.mine).toHaveLength(1);
    t.pass(1);
    expect([t.mine.length, t.theirs.length]).toEqual([0, 1]);
  });
});
