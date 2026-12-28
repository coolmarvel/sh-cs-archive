import { describe, expect, it } from "vitest";
import { Queue, scenarios } from "./frames";

const states = (n: number) => scenarios("ko")[n].frames.map((f) => f.state);
const busy = (n: number) => states(n).map((s) => s.who.filter((w) => w.doing === "holds").length);

describe("CASE-661 붙들린 줄을 만났을 때", () => {
  it("줄을 서면 일꾼이 셋이어도 한 번에 하나만 일한다", () => {
    expect(Math.max(...busy(0))).toBe(1);
    expect(states(0)[3].who.map((w) => w.doing)).toEqual(["holds", "waits", "waits"]);
  });

  it("기다리는 것은 앞의 트랜잭션이 끝나는 때다", () => {
    expect(states(0)[3].who.map((w) => w.on)).toEqual([undefined, "T1", "T1"]);
    expect(states(0)[4].who.find((w) => w.name === "T3")!.on).toBe("T2");
  });

  it("건너뛰면 셋이 저마다 다른 일을 붙든다", () => {
    const s = states(1)[3];
    expect(s.who.map((w) => w.at)).toEqual([0, 1, 2]);
    expect(s.skipped).toEqual([0, 1]);
  });

  it("되돌린 일은 다시 비고, 다음에 찾는 쪽이 이어받는다", () => {
    const s = states(1);
    expect(s[5].items[1].state).toBe("new");
    expect(s[6].who.find((w) => w.name === "T3")!.at).toBe(1);
    expect(s.at(-1)!.items.every((x) => x.state === "done")).toBe(true);
  });

  it("바로 포기하면 줄을 서지 않는다", () => {
    const q = new Queue(["좌석 1", "좌석 2"], ["T1", "T2"], "nowait");
    expect(q.take("T1", 0).got).toBe(0);
    expect(q.take("T2", 0).got).toBeNull();
    expect(q.snap().who.map((w) => w.doing)).toEqual(["holds", "rests"]);
    expect(states(2).some((s) => s.who.some((w) => w.doing === "waits"))).toBe(false);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([6, 8, 6]);
  });
});
