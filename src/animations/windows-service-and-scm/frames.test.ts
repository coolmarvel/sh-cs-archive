import { describe as suite, expect, it } from "vitest";
import {
  LIMIT,
  PHASES,
  appOf,
  loggedOn,
  outcome,
  scenarios,
  servicesRun,
  type PromiseState,
  type WhoState,
} from "./frames";

suite("윈도우 서비스와 SCM (CASE-531)", () => {
  const [who, promise] = scenarios("ko");

  it("서비스는 로그인하기 전에도, 로그아웃한 뒤에도 돌고 내 프로그램은 로그인한 동안만 돈다", () => {
    const phases = who.frames.map((f) => (f.state as WhoState).phase);
    expect(phases).toEqual([...PHASES]);
    expect(phases.map(servicesRun)).toEqual([false, true, true, true]);
    expect(phases.map(loggedOn)).toEqual([false, false, true, false]);
    expect(phases.map(appOf)).toEqual(["none", "none", "running", "ended"]);
  });

  it("SCM 이 띄운 서비스 프로그램만 연결되고, 더블클릭은 1063, 보통 프로그램은 30초 뒤 1053", () => {
    const rows = promise.frames.map((f) => f.state as PromiseState);
    expect(rows.map((s) => outcome(s.by, s.program, s.asked, s.waited))).toEqual([
      "waiting",
      "connected",
      1063,
      "waiting",
      1053,
    ]);
    expect(outcome("scm", "notepad.exe", true, LIMIT - 1)).toBe("waiting");
    expect(outcome("scm", "svc.exe", false, LIMIT)).toBe(1053);
  });
});
