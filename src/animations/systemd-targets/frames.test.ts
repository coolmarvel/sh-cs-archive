import { describe, expect, it } from "vitest";
import { GATES, UNITS, boot, scenarios, type NetworkState } from "./frames";

describe("target (OS-010)", () => {
  const shots = boot(UNITS);

  it("지점은 차례로 닿고, 뒤 묶음은 앞 지점에 닿은 다음에 시작한다", () => {
    expect(shots.at(-1)!.reached).toBe(GATES.length);
    for (const u of UNITS) {
      const first = shots.find((s) => s.phase[u.name] !== "waiting")!;
      expect(first.reached, u.name).toBeGreaterThanOrEqual(u.gate);
    }
  });

  it("app 은 db 가 끝난 뒤에 시작한다", () => {
    const starting = shots.find((s) => s.phase["app.service"] === "starting")!;
    expect(starting.phase["db.service"]).toBe("done");
  });

  it("실패한 유닛이 있어도 multi-user.target 에 닿는다", () => {
    expect(shots.at(-1)!.phase["report.service"]).toBe("failed");
  });

  it("network.target 뒤에서는 주소 없이 시작하고, network-online.target 은 주소를 기다린다", () => {
    const states = scenarios("ko")[1].frames.map((f) => f.state as NetworkState);
    expect(states.find((s) => s.app === "failed")).toMatchObject({
      net: 1,
      after: "network.target",
    });
    expect(states.find((s) => s.app === "running")).toMatchObject({
      net: 2,
      after: "network-online.target",
    });
  });
});
