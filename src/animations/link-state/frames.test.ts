import { describe as group, expect, it } from "vitest";
import { NAMES, around, describe, pathTo, scenarios, shortest } from "./frames";

const [notes, count, cut] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("링크 상태", () => {
  it("비용과 길이 실험에서 본 것과 같다: 5(C 쪽), 끊긴 뒤 12(B 쪽)", () => {
    const cost = (tree: ReturnType<typeof shortest>, p: string) =>
      tree.find(([q]) => q === p)?.[1].cost;
    expect(cost(shortest("A"), "net")).toBe(5);
    expect(pathTo(shortest("A"), "net")).toEqual(["A", "C", "D", "net"]);
    expect(pathTo(shortest("A"), "B")).toEqual(["A", "C", "D", "B"]);
    expect(cost(shortest("A", ["CD"]), "net")).toBe(12);
    expect(pathTo(shortest("A", ["CD"]), "net")).toEqual(["A", "B", "D", "net"]);
  });

  it("쪽지에는 제 둘레만 적는다", () => {
    expect(around("D")).toEqual([
      { to: "B", cost: 1 },
      { to: "C", cost: 3 },
      { to: "net", cost: 1 },
    ]);
    expect(around("C", ["CD"])).toEqual([{ to: "A", cost: 1 }]);
  });

  it("같은 지도로 셈하면 첫걸음을 따라가도 길이 돌지 않는다", () => {
    for (const broken of [[], ["CD"]]) {
      for (const start of NAMES) {
        const seen: string[] = [];
        for (let at: string = start; at !== "net";) {
          expect(seen).not.toContain(at);
          seen.push(at);
          at = pathTo(shortest(at as (typeof NAMES)[number], broken), "net")[1];
        }
      }
    }
  });

  it("다 퍼진 뒤에는 모든 라우터의 쪽지가 같다", () => {
    const same = (s: (typeof notes)[number]) =>
      new Set(NAMES.map((n) => JSON.stringify(NAMES.map((k) => s.notes[n][k])))).size;
    expect(same(notes[notes.length - 1])).toBe(1);
    expect(notes.slice(0, 4).every((s) => same(s) > 1)).toBe(true);
    // 끊긴 것을 적은 새 쪽지 둘은 번호가 오르고 넷 모두에게 닿는다
    const last = cut[cut.length - 1];
    expect(last.notes.A).toEqual({ A: 1, B: 1, C: 2, D: 2 });
    expect(same(last)).toBe(1);
    expect(describe(count[1])).toContain("A counts: A 0, C 1");
  });
});
