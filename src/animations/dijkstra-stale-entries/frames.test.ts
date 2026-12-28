import { describe, expect, it } from "vitest";
import { TOWN, costs, dijkstra } from "../weighted-paths/roads";
import { DROP, KEEP, MOVE } from "./frames";

const last = <T>(xs: readonly T[]) => xs[xs.length - 1];
const best = costs(last(dijkstra(TOWN, "A")).notes);
const names = (s: (typeof DROP)[number]) => s.queue.map((e) => `${e.id}${e.cost}`).join(" ");

describe("CASE-606 큐에 남은 낡은 항목", () => {
  it("세 방법의 답이 같다", () => {
    for (const run of [DROP, KEEP, MOVE]) {
      expect(costs(last(run).notes)).toEqual(best);
      expect(last(run).settled.join("")).toBe("ACBDE");
    }
  });

  it("새로 넣고 버리면 일곱 번 넣고 둘을 버린다", () => {
    expect(DROP.map(names)).toEqual([
      "A0",
      "C1 B4",
      "B3 B4 D9",
      "B4 D8 D9",
      "D8 D9",
      "D9 E11",
      "E11",
      "",
    ]);
    expect(DROP.filter((s) => s.stale).map((s) => `${s.out!.id}${s.out!.cost}`)).toEqual([
      "B4",
      "D9",
    ]);
    expect([last(DROP).pushes, last(DROP).dropped, last(DROP).looks]).toEqual([7, 2, 12]);
  });

  it("버리지 않으면 같은 길을 또 봐서 열여덟 번이 된다", () => {
    expect(KEEP.map((s) => s.looks)).toEqual([0, 2, 5, 8, 11, 14, 17, 18]);
    for (const s of KEEP.filter((x) => x.stale)) expect(s.added).toEqual([]);
  });

  it("넣어 둔 것을 고치면 다섯 번만 넣는다", () => {
    expect(MOVE.map(names)).toEqual(["A0", "C1 B4", "B3 D9", "D8", "E11", ""]);
    expect(last(MOVE).pushes).toBe(5);
    expect(MOVE.flatMap((s) => s.moved)).toHaveLength(2);
  });
});
