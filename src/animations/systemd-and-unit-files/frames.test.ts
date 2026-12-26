import { describe, expect, it } from "vitest";
import { UNIT_TEXT, parseUnit, scenarios } from "./frames";

const states = scenarios("ko")[0].frames.map((f) => f.state);

describe("유닛 파일의 세 칸 (OS-010)", () => {
  it("파일을 칸과 값으로 읽고, 주석과 빈 줄은 건너뛴다", () => {
    expect(parseUnit(UNIT_TEXT)).toEqual({
      Unit: { After: "db.service" },
      Service: { ExecStart: "/opt/app/server", Restart: "on-failure" },
      Install: { WantedBy: "multi-user.target" },
    });
    expect(parseUnit("# x\n; y\n\n[Unit]\nAfter=a=b").Unit).toEqual({ After: "a=b" });
  });

  it("[Install] 은 enable 때 처음이자 마지막으로 읽는다", () => {
    const read = states.map((s) => [s.command, s.reading]).filter(([, section]) => section);
    expect(read).toEqual([
      ["start", "Unit"],
      ["start", "Service"],
      ["start", "Service"],
      ["enable", "Install"],
    ]);
    expect(states.find((s) => s.linked)).toMatchObject({ command: "enable" });
  });

  it("오류로 죽으면 새 PID 로 다시 뜬다", () => {
    const pids = states.flatMap((s) => (s.process?.alive ? [s.process.pid] : []));
    expect([...new Set(pids)]).toHaveLength(2);
  });
});
