import { describe, expect, it } from "vitest";
import { run } from "../write-skew/oncall";
import { SHARED, WATCHED, orders, overlapped, scenarios, serial } from "./frames";

describe("CASE-643 SERIALIZABLE", () => {
  it("하나씩 돌리면 어느 차례든 한 명이 남고, 겹치면 0명이다", () => {
    expect(serial(["T1", "T2"])).toEqual({
      turns: [
        { who: "T1", count: 2, leaves: true },
        { who: "T2", count: 1, leaves: false },
      ],
      left: ["lee"],
    });
    expect(serial(["T2", "T1"]).left).toEqual(["kim"]);
    expect(overlapped().left).toEqual([]);
    expect(orders().at(-1)!.compare).toBe(true);
  });

  it("지켜보는 쪽은 아무도 기다리게 하지 않고 T2 의 확정을 실패시킨다", () => {
    const states = run("watch", WATCHED);
    expect(states.some((s) => s.sides.T1.phase === "wait" || s.sides.T2.phase === "wait")).toBe(
      false,
    );
    expect(states[3].order).toEqual([["T2", "T1"]]);
    expect(states[4].order).toEqual([
      ["T2", "T1"],
      ["T1", "T2"],
    ]);
    expect(states[6].sides.T2.phase).toBe("failed");
    expect(states[6].onCall).toBe(1);
  });

  it("겹치지 않으면 지켜보는 쪽도 둘 다 확정한다", () => {
    const last = run("watch", [
      { who: "T1", do: "count" },
      { who: "T1", do: "write" },
      { who: "T1", do: "commit" },
      { who: "T2", do: "count" },
      { who: "T2", do: "stay" },
    ]).at(-1)!;
    expect(last).toMatchObject({ onCall: 1, over: true, order: [] });
  });

  it("붙드는 쪽은 T1 이 기다리고 T2 가 실패한 뒤 T1 이 이어 간다", () => {
    const states = run("share", SHARED);
    expect(states[3].sides.T1.phase).toBe("wait");
    expect(states[4].sides.T2.phase).toBe("failed");
    expect(states[4].held.every((h) => h.who === "T1")).toBe(true);
    expect(states[5].sides.T1.phase).toBe("draft");
    expect(states.at(-1)!.onCall).toBe(1);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([7, 7, 7]);
  });
});
