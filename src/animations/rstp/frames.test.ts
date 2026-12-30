import { describe, expect, it } from "vitest";
import { MEASURED as WAITED } from "../stp-waiting/frames";
import { LINKS, linkOf, portOf, send, tick, type SwitchId } from "../switch-loop/ring";
import { UNDER, netOf, scenarios } from "./frames";

const [near, plug, far] = scenarios("ko").map(({ frames }) => frames.map((f) => f.state));

describe("CASE-714 RSTP", () => {
  it("어느 단계에도 열린 고리가 없다: 모두에게 한 말이 세 번 안에 사라진다", () => {
    for (const state of [...near, ...plug, ...far])
      for (const src of ["a", "b", "c"] as const) {
        const net = netOf(state);
        let { copies } = send(net, { src, dst: "all" }, "q");
        for (let i = 0; i < 3; i += 1) copies = tick(net, copies).copies;
        expect(copies, JSON.stringify(state.ports)).toEqual([]);
      }
  });

  it("그냥 열면 고리다: 새 선의 두 끝을 묻지 않고 열어 본다", () => {
    const net = netOf({ links: LINKS, ports: {} });
    let { copies } = send(net, { src: "a", dst: "all" }, "q");
    for (let i = 0; i < 30; i += 1) copies = tick(net, copies).copies;
    expect(copies).toHaveLength(2);
  });

  it("장면: 막힌 동안에만 길이 없다", () => {
    const ways = (frames: typeof near) => frames.map((s) => s.way.join("-"));
    expect(ways(near)).toEqual(["c-3-1-a", "", "c-3-2-1-a", "c-3-2-1-a"]);
    expect(ways(plug)).toEqual(["c-3-2-1-a", "c-3-2-1-a", "", "", "c-3-1-a"]);
    expect(ways(far)).toEqual(["", "", "", "b-2-3-1-a", "b-2-3-1-a"]);
  });

  it("말은 이어진 선으로만 오간다", () => {
    for (const { talk, links } of [...near, ...plug, ...far])
      if (talk) expect(links).toContain(linkOf(talk.from, talk.to));
    expect(portOf(3 as SwitchId, 2)).toBe("32");
  });

  it("잰 값: 기다리던 때의 천분의 일이 안 된다", () => {
    expect(UNDER).toBeLessThan(Math.min(WAITED.near, WAITED.far) / 1000);
  });
});
