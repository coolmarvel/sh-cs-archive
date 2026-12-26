import { describe, expect, it } from "vitest";
import { appState, scenarios } from "./frames";

const [simple, exec, notify] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("언제 시작을 마쳤다고 치나 (OS-010)", () => {
  it("simple 은 프로세스, exec 는 실행, notify 는 준비에서 active 가 된다", () => {
    expect((["fork", "exec", "ready"] as const).map((at) => appState("simple", at, false))).toEqual(
      ["active", "active", "active"],
    );
    expect((["fork", "exec", "ready"] as const).map((at) => appState("exec", at, false))).toEqual([
      "activating",
      "active",
      "active",
    ]);
    expect((["fork", "exec", "ready"] as const).map((at) => appState("notify", at, false))).toEqual(
      ["activating", "activating", "active"],
    );
  });

  it("simple 은 파일이 없어도 먼저 active 가 되고 next 를 보낸 다음에야 failed 가 된다", () => {
    expect(simple.map((s) => s.app)).toEqual(["inactive", "active", "active", "failed", "failed"]);
    expect(simple.findIndex((s) => s.next === "started")).toBeLessThan(
      simple.findIndex((s) => s.app === "failed"),
    );
  });

  it("exec 는 준비 전에 next 를 보내 거절당하고, notify 는 준비된 뒤에 보낸다", () => {
    expect(exec.find((s) => s.calling)).toMatchObject({ at: "exec", next: "refused" });
    expect(notify.find((s) => s.calling)).toMatchObject({ at: "ready", next: "connected" });
  });

  it("next 는 app 이 active 가 되기 전에 시작하지 않는다", () => {
    for (const states of [simple, exec, notify]) {
      const first = states.find((s) => s.next !== "waiting")!;
      expect(first.app).toBe("active");
    }
  });
});
