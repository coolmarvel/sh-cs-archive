import { describe, expect, it } from "vitest";
import { FAR, NEAR, PATHS, scenarios } from "./frames";
import { HEAD_START, barAt, race } from "./race";

const [fine, blocked, slow] = scenarios("ko").map(({ frames }) => frames.map((f) => f.state));

describe("CASE-719 해피 아이볼스", () => {
  it("앞의 것이 제때 열리면 둘째는 출발하지 않는다", () => {
    expect(race(HEAD_START, NEAR).runners.four).toBeNull();
    expect(race(HEAD_START + 1, NEAR).runners.four).toEqual({
      start: HEAD_START,
      opens: HEAD_START + NEAR,
    });
  });

  it("먼저 출발한 쪽도 빠른 쪽도 아니라 먼저 열린 쪽이 이긴다", () => {
    expect(race(FAR, NEAR).winner).toBe("six");
    expect(race(400, NEAR).winner).toBe("four");
    expect(race(null, NEAR).winner).toBe("four");
    expect(race(null, null).winner).toBeNull();
  });

  it("실험에서 잰 열리는 때와 같다: 막히면 300 ms, 왕복 250 이면 250 ms", () => {
    expect(race(null, NEAR).runners.four!.opens).toBe(300);
    expect(race(FAR, NEAR).runners.six!.opens).toBe(250);
    expect(PATHS.map((six) => race(six, NEAR).winner)).toEqual(["six", "six", "four", "four"]);
  });

  it("거둔 쪽의 막대는 늦은 답이 올 때까지, 답이 없으면 거둔 때까지다", () => {
    expect(barAt(race(FAR, NEAR), "four", 250)).toEqual({ from: 200, to: 250, state: "shut" });
    expect(barAt(race(FAR, NEAR), "four", 300)).toEqual({ from: 200, to: 300, state: "shut" });
    expect(barAt(race(null, NEAR), "six", 400)).toEqual({ from: 0, to: 300, state: "shut" });
  });

  it("장면: 마지막에 쓰는 쪽은 IPv6, IPv4, IPv6 다", () => {
    expect([fine, blocked, slow].map((states) => states.at(-1)!.open)).toEqual([
      "six",
      "four",
      "six",
    ]);
    expect(fine.at(-1)!.bars.four).toBeNull();
  });
});
