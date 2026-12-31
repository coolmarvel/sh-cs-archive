import { describe as group, expect, it } from "vitest";
import { BOXES, PORTS, boxFor, inTurn, lookUp, scenarios, serverFor } from "./frames";

const [bare, copied, sums] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("장비가 쓰러지면", () => {
  it("표가 비어 있으면 열린 연결을 모두 거절하고 새 연결만 받는다", () => {
    expect(PORTS.map((p) => lookUp([], p))).toEqual([null, null, null]);
    expect(bare[2].moving.every((m) => m.to === null && m.box === "lb2")).toBe(true);
    expect(bare[3].moving.map((m) => m.to)).toEqual(["s1"]);
  });

  it("베낀 표가 있으면 같은 서버로 가고, 아직 못 베낀 연결은 끊긴다", () => {
    const before = inTurn(PORTS);
    expect(copied[2].moving.map((m) => m.to)).toEqual(before.map((r) => r.server));
    expect(copied[4].moving.map((m) => m.to)).toEqual(["s1", "s2", "s3", null]);
  });

  it("같은 셈을 하면 어느 장비로 가도 서버가 같다", () => {
    expect(PORTS.map((p) => boxFor(p, BOXES))).toEqual(["lb1", "lb1", "lb2"]);
    expect(new Set(PORTS.map(serverFor)).size).toBe(3);
    const servers = (i: number) =>
      Object.fromEntries(sums[i].moving.map((m) => [m.port, m.to] as const));
    expect(servers(3)).toEqual(servers(1));
    expect(sums[3].moving.every((m) => m.box === "lb2")).toBe(true);
  });
});
