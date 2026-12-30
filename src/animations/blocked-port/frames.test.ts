import { describe, expect, it } from "vitest";
import { PLAIN, rolesOf, settle, type Costs } from "../root-bridge/tree";
import { LINKS, newNet, send, tick, type Port } from "../switch-loop/ring";
import { scenarios } from "./frames";

const [even, slow] = scenarios("ko").map(({ frames }) => frames.map((f) => f.state));
const EVEN: Costs = { 12: 4, 13: 4, 23: 4 };

const roles = (costs: Costs, ids = PLAIN) => rolesOf(ids, costs, settle(ids, costs));
const blocked = (costs: Costs, ids = PLAIN) =>
  Object.entries(roles(costs, ids)).flatMap(([port, role]) => (role === "blocked" ? [port] : []));

describe("CASE-712 막을 포트 고르기", () => {
  it("비용이 모두 같으면 번호가 가장 큰 S3 의 S2 쪽 포트가 남는다", () => {
    expect(roles(EVEN)).toEqual({
      12: "designated",
      13: "designated",
      21: "root",
      31: "root",
      23: "designated",
      32: "blocked",
    });
  });

  it("실험(리눅스 브리지, 2026-12-30)과 같은 곳이 막힌다", () => {
    expect(blocked({ 12: 4, 13: 19, 23: 4 })).toEqual(["31"]);
    expect(blocked({ 12: 19, 13: 4, 23: 4 })).toEqual(["21"]);
  });

  it("루트가 바뀌면 막히는 곳도 바뀐다", () => {
    expect(blocked(EVEN, { ...PLAIN, 3: { priority: 4096, mac: 30 } })).toEqual(["21"]);
  });

  it("선이 하나 빠지면 막을 포트가 없다", () => {
    expect(blocked({ 12: 4, 13: 4 })).toEqual([]);
    expect(blocked({ 13: 4, 23: 4 })).toEqual([]);
  });

  it("막은 뒤에는 모두에게 한 말이 한 번씩만 들리고 끝난다", () => {
    for (const costs of [EVEN, { 12: 4, 13: 19, 23: 4 }, { 12: 19, 13: 4, 23: 4 }]) {
      const net = newNet(LINKS, blocked(costs) as Port[]);
      let copies = send(net, { src: "a", dst: "all" }, "q").copies;
      const heard: string[] = [];
      for (let i = 0; i < 6; i += 1) {
        const turn = tick(net, copies);
        copies = turn.copies;
        heard.push(...turn.heard);
      }
      expect(copies).toEqual([]);
      expect(heard.sort()).toEqual(["b", "c"]);
    }
  });

  it("장면: 역할이 하나씩 늘고, 사본은 막힌 포트에서 버려진다", () => {
    expect(even.map((s) => Object.keys(s.roles).length)).toEqual([0, 2, 4, 5, 6, 6, 6, 6, 6]);
    expect(even[7]).toMatchObject({ copies: [], dropped: { from: 2, to: 3 } });
    expect(even.at(-1)).toMatchObject({ tree: true, roles: { 32: "blocked" } });
    expect(slow.at(-1)).toMatchObject({ tree: true, roles: { 31: "blocked", 32: "root" } });
  });
});
