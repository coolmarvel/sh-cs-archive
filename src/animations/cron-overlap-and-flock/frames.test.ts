import { describe, expect, it } from "vitest";
import { COUNT, LENGTH, phase, running, runs, scenarios, type Mode } from "./frames";

const most = (mode: Mode) =>
  Math.max(...Array.from({ length: 30 }, (_, now) => running({ mode, now }).length));

describe("겹쳐 도는 작업 (OS-012, CASE-503)", () => {
  it("그냥 돌리면 둘이 겹치고, 자물쇠를 쓰면 언제나 하나다", () => {
    expect(most("plain")).toBe(2);
    expect(most("skip")).toBe(1);
    expect(most("wait")).toBe(1);
  });

  it("flock -n 은 잠긴 동안 뜬 실행을 건너뛴다", () => {
    expect(runs("skip").map((r) => r.from)).toEqual([0, null, 10, null]);
  });

  it("기다리면 늦어지는 시간이 쌓인다", () => {
    expect(runs("wait").map((r) => r.from! - r.due)).toEqual([0, 2, 4, 6]);
    expect(runs("wait").map((r) => r.from! + LENGTH)).toEqual([7, 14, 21, 28]);
  });

  it("장면의 글이 말하는 때와 실행의 상태가 맞는다", () => {
    const at = (mode: Mode, now: number) => runs(mode).map((r) => phase(r, now));
    expect(at("skip", 5)).toEqual(["running", "refused", "future", "future"]);
    expect(at("wait", 6)).toEqual(["running", "waiting", "future", "future"]);
    expect(at("wait", 12)).toEqual(["done", "running", "waiting", "future"]);
    expect(at("wait", 16)).toEqual(["done", "done", "running", "waiting"]);
    for (const { frames } of scenarios("ko")) expect(frames.length).toBeLessThanOrEqual(COUNT + 1);
  });
});
