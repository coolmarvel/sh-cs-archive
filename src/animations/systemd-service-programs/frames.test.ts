import { describe, expect, it } from "vitest";
import { after, command, judge, scenarios, type Rules } from "./frames";

const NONE: Rules = { success: [], restart: "no" };
const LISTED: Rules = { success: [143], restart: "on-failure" };

describe("끝난 모습과 판정 (OS-010)", () => {
  it("0 과 SIGTERM 은 깨끗하고, 143 은 적어 두어야 깨끗하다", () => {
    expect(judge({ by: "exit", code: 0 }, NONE)).toEqual({ clean: true, reason: "zero" });
    expect(judge({ by: "signal", name: "SIGTERM" }, NONE).clean).toBe(true);
    expect(judge({ by: "exit", code: 143 }, NONE)).toEqual({ clean: false, reason: "nonzero" });
    expect(judge({ by: "exit", code: 143 }, LISTED)).toEqual({ clean: true, reason: "listed" });
  });

  it("SIGKILL 과 SIGSEGV 로 죽으면 실패다", () => {
    for (const name of ["SIGKILL", "SIGSEGV"])
      expect(judge({ by: "signal", name }, NONE).clean, name).toBe(false);
  });

  it("실패만 다시 띄우고, systemctl stop 으로 멈춘 것은 다시 띄우지 않는다", () => {
    expect(after(false, LISTED, false)).toBe("restart");
    expect(after(false, LISTED, true)).toBe("failed");
    expect(after(true, LISTED, false)).toBe("inactive");
  });

  it("다시 뜬 프로세스에는 새 PID 로 kill 을 보낸다", () => {
    const kills = scenarios("ko")[1].frames.map((f) => command(f.state));
    expect(kills).toEqual([null, "kill 4321", "kill 4321", null, "kill 4350"]);
  });
});
