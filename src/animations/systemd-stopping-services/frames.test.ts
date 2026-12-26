import { describe, expect, it } from "vitest";
import { phaseAt, scenarios, targets, type StopSpec } from "./frames";

const [inTime, late, onlyMain] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("서비스 멈추기 (OS-010)", () => {
  it("SIGTERM 다음에 SIGCONT, 시간을 넘기면 SIGKILL 이다", () => {
    expect(inTime.flatMap((s) => s.signal ?? [])).toEqual(["SIGTERM", "SIGCONT"]);
    expect(late.flatMap((s) => s.signal ?? [])).toEqual(["SIGTERM", "SIGKILL"]);
    expect(late.find((s) => s.signal === "SIGKILL")).toMatchObject({ to: ["main"], elapsed: 3 });
  });

  it("제시간에 비면 inactive, 넘기면 failed (Result: timeout) 로 끝난다", () => {
    expect(inTime.at(-1)).toMatchObject({ unit: "inactive (dead)", elapsed: 5 });
    expect(late.at(-1)!.unit).toBe("failed (Result: timeout)");
  });

  it("KillMode=process 면 자식은 시그널을 받지 않고 남는다", () => {
    expect(targets("control-group")).toEqual(["main", "child"]);
    expect(targets("process")).toEqual(["main"]);
    expect(onlyMain.at(-1)).toMatchObject({ unit: "inactive (dead)", phase: { child: "left" } });
  });

  it("정리는 걸리는 초를 채워야 끝난다", () => {
    const spec: StopSpec = {
      killMode: "control-group",
      timeout: 90,
      cleanup: { main: 5, child: 2 },
    };
    expect([0, 4, 5].map((t) => phaseAt(spec, "main", t))).toEqual([
      "cleaning",
      "cleaning",
      "done",
    ]);
  });
});
