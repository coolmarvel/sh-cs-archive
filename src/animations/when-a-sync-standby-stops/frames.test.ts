import { describe, expect, it } from "vitest";
import { describe as say, scenarios } from "./frames";

const [stuck, canceled, any] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const answers = (states: typeof stuck) =>
  states.map((s) => s.commits.map((c) => c.answer).join(" "));

describe("동기 대기 서버가 멈춘 장면", () => {
  it("답할 서버가 없으면 뒤의 확정이 모두 기다리고, 돌아와 답하면 함께 풀린다", () => {
    expect(answers(stuck)).toEqual([
      "told",
      "told",
      "told wait",
      "told wait wait",
      "told wait wait",
      "told told told",
    ]);
    expect(stuck.map((s) => s.primary.reads)).toEqual([
      "A=70",
      "A=70",
      "A=70",
      "A=70",
      "A=70",
      "A=50",
    ]);
  });

  it("취소하면 경고를 받고, 확정한 값은 주 서버에만 있다", () => {
    expect(answers(canceled)).toEqual(["told wait", "told warned", "told warned", "told warned"]);
    expect(canceled.map((s) => s.primary.reads)).toEqual(["A=70", "A=50", "A=50", "A=50"]);
    expect(canceled[1].commits[1].kept).toBe("here");
    expect(canceled[3].standbys[0]).toMatchObject({ on: true, has: 1, reads: "A=70", lost: true });
  });

  it("둘 가운데 하나만 답하면 된다", () => {
    expect(answers(any)).toEqual([
      "wait",
      "told",
      "told",
      "told told",
      "told told wait",
      "told told told",
    ]);
    expect(any.map((s) => s.standbys.map((b) => (b.on ? b.has : `off ${b.has}`)))).toEqual([
      [0, 0],
      [1, 0],
      [1, 1],
      ["off 1", 2],
      ["off 1", "off 2"],
      [3, "off 2"],
    ]);
  });

  it("말로 옮긴 상태", () => {
    expect(say(canceled[1])).toContain("취소되어 경고");
    expect(say(any[4])).toContain("대기 서버 2(꺼짐)");
  });
});
