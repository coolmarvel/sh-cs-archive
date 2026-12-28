import { describe as suite, expect, it } from "vitest";
import {
  ACTIONS,
  ENDINGS,
  isFailure,
  scenarios,
  slotOf,
  type CrashState,
  type JudgeState,
} from "./frames";

suite("서비스의 실패와 복구 (CASE-538)", () => {
  const [crash, judge] = scenarios("ko");

  it("실패 횟수에 맞는 칸을 보고, 칸이 모자라면 마지막 칸을 되풀이한다", () => {
    expect([1, 2, 3, 4, 9].map(slotOf)).toEqual([0, 1, 2, 2, 2]);
    const rows = crash.frames.map((f) => f.state as CrashState);
    expect(rows.map((s) => s.fails)).toEqual([0, 1, 1, 2, 2, 3, 0]);
    expect(rows.map((s) => (s.slot === null ? null : ACTIONS[s.slot]))).toEqual([
      null,
      "restart",
      null,
      "restart",
      null,
      "none",
      null,
    ]);
    // 다시 뜬 것은 늘 새 프로세스다
    const pids = rows.flatMap((s) => (s.pid === null ? [] : [s.pid]));
    expect(new Set(pids).size).toBe(pids.length);
  });

  it("보고 없이 끝난 것만 실패이고, 표시를 켜면 오류로 멈춘 것도 친다", () => {
    expect(ENDINGS.filter((e) => isFailure(e, false))).toEqual(["vanished"]);
    expect(ENDINGS.filter((e) => isFailure(e, true))).toEqual(["vanished", "error"]);
    const rows = judge.frames.map((f) => f.state as JudgeState);
    expect(rows.map((s) => s.seen.length)).toEqual([0, 1, 2, 3, 3, 4]);
    expect(rows.map((s) => s.strict)).toEqual([false, false, false, false, true, true]);
  });
});
