import { describe, expect, it } from "vitest";
import { BYTES, LIMITS, NOTE, scenarios, usedKb } from "./frames";
import { STEPS } from "../dfs-one-way-down/frames";

const [calls, note, deep] = scenarios("ko");

describe("쌓인 부름 (DSA-002)", () => {
  it("CASE-596: 가장 깊을 때 여섯이 쌓이고, 나중에 부른 것이 먼저 끝난다", () => {
    expect(calls.frames.map((f) => f.state.stack.join(""))).toEqual([
      "A",
      "AB",
      "ABD",
      "AB",
      "ABE",
      "ABECFG",
      "ABE",
      "",
    ]);
    expect(Math.max(...STEPS.map((s) => s.path.length))).toBe(6);
    expect(calls.frames.at(-1)?.state.left.join("")).toBe("DGFCEBA");
  });

  it("B 의 부름은 이웃 A, D, E 를 한 번씩만 본다", () => {
    expect(NOTE).toEqual(["A", "D", "E"]);
    expect(note.frames.map((f) => [f.state.stack.join(""), f.state.seen])).toEqual([
      ["AB", 0],
      ["AB", 1],
      ["ABD", 2],
      ["AB", 2],
      ["ABE", 3],
    ]);
  });

  it("112바이트씩 쓰면 1MB 에는 9천 곳까지, 8MB 에는 7만 4천 곳까지 든다", () => {
    const over = deep.frames.map((f) => usedKb(f.state.calls) > f.state.capKb);
    expect(over).toEqual([false, false, true, false]);
    expect(deep.frames.map((f) => usedKb(f.state.calls))).toEqual([109, 984, 1094, 8094]);
    // 잰 한계도 이 셈과 맞는다. 스택의 나머지는 스레드가 시작할 때 쓰는 자리다
    for (const [kb, n] of Object.entries(LIMITS)) {
      const spare = Number(kb) * 1024 - n * BYTES;
      expect(spare).toBeGreaterThan(0);
      expect(spare).toBeLessThan(64 * 1024);
    }
  });
});
