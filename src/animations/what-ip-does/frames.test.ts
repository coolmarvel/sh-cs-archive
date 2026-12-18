import { describe, expect, it } from "vitest";
import { describe as say, scenarios } from "./frames";

const [{ frames }] = scenarios("ko");
const states = frames.map((f) => f.state);

describe("IP 가 하는 일 (NET-004)", () => {
  it("나중에 보낸 2번이 먼저 도착하고, 3번은 윗계층이 다시 보낸 뒤에야 온다", () => {
    expect(states.map((s) => s.arrived.join(""))).toEqual([
      "",
      "",
      "",
      "",
      "",
      "2",
      "21",
      "21",
      "21",
      "213",
      "213",
    ]);
  });

  it("3번은 라우터에서 사라지고, 다음 단계에는 어디에도 없다", () => {
    expect(say(states[7])).toContain("3 lost at R2");
    expect(states[8].packets.map((p) => p.n)).toEqual([1, 2]);
    expect(states[8].missing).toBe(true);
  });

  it("다시 보낸 3번도 IP 에게는 새 패킷이라 A 에서 처음부터 간다", () => {
    const again = states[9].packets.find((p) => p.again);
    expect(again).toMatchObject({ n: 3, at: "B", state: "arrived" });
    expect(again?.path[0]).toBe("A");
  });

  it("마지막에는 셋이 모두 B 에 쉬고 있다", () => {
    expect(states[10].packets.every((p) => p.at === "B" && p.path.length === 1)).toBe(true);
    expect(states[10].missing).toBe(false);
  });
});
