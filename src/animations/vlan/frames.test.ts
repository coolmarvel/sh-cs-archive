import { describe, expect, it } from "vitest";
import { ONE, SPLIT, onFrame, scenarios, type Row } from "./frames";

const [flat, split, apart] = scenarios("ko").map(({ frames }) => frames.map((f) => f.state));
/** 스위치에서 나간 곳들 */
const sent = (states: typeof flat) =>
  states.flatMap((s) => (s.frame && s.at !== "switch" ? [s.at.join("")] : []));

describe("CASE-706 VLAN", () => {
  it("모두에게 하는 말은 번호가 같은 포트로만 나간다", () => {
    expect(onFrame([], ONE, "a", "all")).toEqual(["b", "c", "d"]);
    expect(onFrame([], SPLIT, "a", "all")).toEqual(["c"]);
    expect(onFrame([], SPLIT, "b", "all")).toEqual(["d"]);
  });

  it("같은 MAC 도 VLAN 마다 따로 적고 따로 찾는다", () => {
    const table: Row[] = [{ vlan: 20, mac: "0a", port: 4 }];
    expect(onFrame(table, SPLIT, "a", "all")).toEqual(["c"]);
    expect(table).toEqual([
      { vlan: 20, mac: "0a", port: 4 },
      { vlan: 10, mac: "0a", port: 1 },
    ]);
    // 20 에 적힌 0a 는 10 에서 찾을 때 보이지 않는다
    expect(onFrame([{ vlan: 20, mac: "0a", port: 4 }], SPLIT, "c", "a")).toEqual(["a"]);
  });

  it("장면: 번호가 모두 1 이면 셋이 듣고, 나누면 짝만 듣는다", () => {
    expect([...new Set(sent(flat))]).toEqual(["bcd", "a"]);
    expect(sent(split)).toEqual(["c", "a", "d"]);
    expect(sent(apart)).toEqual(["c"]);
    expect(flat.at(-1)?.bothered).toEqual(["b", "d"]);
    expect(split.every((s) => s.bothered.length === 0)).toBe(true);
  });

  it("장면: 다른 번호의 B 는 끝내 듣지 못하고 표에도 없다", () => {
    expect(apart.at(-1)).toMatchObject({ failed: "a", table: [{ vlan: 10, mac: "0a", port: 1 }] });
    expect(split.at(-1)?.table).toEqual([
      { vlan: 10, mac: "0a", port: 1 },
      { vlan: 10, mac: "0c", port: 3 },
      { vlan: 20, mac: "0b", port: 2 },
    ]);
  });
});
