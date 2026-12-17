import { describe, expect, it } from "vitest";
import { scenarios, unwrap, wrap } from "./frames";
import { rowOffsets } from "./parts";

const states = scenarios("ko")[0].frames.map((f) => f.state);
const row = (side: string) => states.filter((s) => s.side === side).map((s) => s.parts.join(" "));

describe("캡슐화 (NET-002, CASE-014)", () => {
  it("내려가며 앞에 하나씩 붙고 2계층만 뒤에도 붙인다", () => {
    expect(row("sender")).toEqual(["DATA", "TCP DATA", "IP TCP DATA", "ETH IP TCP DATA FCS"]);
    expect(states.find((s) => s.side === "sender" && s.level === 2)!.hot).toEqual(["ETH", "FCS"]);
  });

  it("받는 쪽 같은 층은 보낸 쪽 같은 층이 만든 묶음을 그대로 본다", () => {
    expect(row("receiver")).toEqual([...row("sender")].reverse());
    for (const level of [7, 4, 3, 2])
      expect(states.find((s) => s.side === "receiver" && s.level === level)!.hot).toEqual(
        states.find((s) => s.side === "sender" && s.level === level)!.hot,
      );
  });

  it("unwrap 은 wrap 을 되돌린다", () => {
    for (const level of [7, 4, 3, 2] as const)
      expect(unwrap(level, wrap(level, ["DATA"]))).toEqual(["DATA"]);
  });

  it("조각 줄은 가운데가 맞는다", () => {
    expect(rowOffsets([10, 20, 30], 5)).toEqual([-30, -10, 20]);
  });
});
