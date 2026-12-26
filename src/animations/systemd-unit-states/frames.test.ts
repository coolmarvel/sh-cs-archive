import { describe, expect, it } from "vitest";
import { PATHS, scenarios, statusLine } from "./frames";

const [run, fail, once] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("유닛의 상태 (OS-010)", () => {
  it("돌고 멈추면 네 상태를 지나 처음으로 돌아온다", () => {
    expect(run.slice(0, 5).map((s) => s.active)).toEqual([
      "inactive",
      "activating",
      "active",
      "deactivating",
      "inactive",
    ]);
  });

  it("status 줄은 ACTIVE 다음 괄호에 SUB 를 적고, 실패하면 Result 를 붙인다", () => {
    expect(statusLine(run[2])).toBe("Active: active (running)");
    expect(statusLine(fail[1])).toBe("Active: failed (Result: exit-code)");
  });

  it("스스로 끝나면 deactivating 을 거치지 않고 바로 failed 나 inactive 로 간다", () => {
    expect(fail[1].move).toEqual({ from: "active", to: "failed" });
    expect(once[2].move).toEqual({ from: "activating", to: "inactive" });
    expect(fail[2].move).toBeNull();
  });

  it("그린 길과 지나는 길이 꼭 같다", () => {
    const used = [...run, ...fail, ...once].flatMap((s) => (s.move ? [s.move] : []));
    const names = (paths: (readonly [string, string])[]) => [...new Set(paths.map(String))].sort();
    expect(names(used.map((m) => [m.from, m.to] as const))).toEqual(names([...PATHS]));
  });

  it("한 번 하는 일은 RemainAfterExit= 가 있을 때만 active 로 남는다", () => {
    expect(once.map((s) => s.active)).toEqual([
      "inactive",
      "activating",
      "inactive",
      "activating",
      "active",
    ]);
    expect(once.at(-1)!.sub).toBe("exited");
  });
});
