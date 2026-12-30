import { describe as group, expect, it } from "vitest";
import { DEAD, cheapest, describe, scenarios } from "./frames";

const [plan, stop, lift] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("라우터가 하는 두 가지 일", () => {
  it("위는 끊기지 않은 길 가운데 가장 싼 것을 고른다", () => {
    expect(cheapest({ C: 20, D: 30 })).toBe("C");
    expect(cheapest({ C: null, D: 30 })).toBe("D");
    expect(cheapest({ C: null, D: null })).toBeNull();
    expect(cheapest({})).toBeNull();
  });

  it("소식이 와도 위가 내려 적기 전에는 아래의 줄이 바뀌지 않는다", () => {
    expect(plan.map(describe)).toEqual([
      "above: nothing | below: nothing",
      "above: C 20, D 30 | below: nothing | news",
      "above: C 20, D 30 | below: C | write",
      "above: C 20, D 30 | below: C | packet",
      "above: C gone, D 30 | below: C | news",
      "above: C gone, D 30 | below: D | write",
      "above: C gone, D 30 | below: D | packet",
    ]);
  });

  it("위가 멈춰도 이웃이 길을 지우기 전까지는 패킷이 넘어간다", () => {
    for (const s of stop) {
      if (s.view !== "stop") throw new Error("다른 장면");
      expect(s.route).toBe(s.quiet < DEAD);
      expect(s.through).toBe(s.route);
    }
    expect(stop.some((s) => s.view === "stop" && !s.running && s.through)).toBe(true);
  });

  it("지나는 패킷은 위로 올라가지 않고, 라우터에게 온 것만 올라간다", () => {
    expect(lift.map(describe)).toEqual([
      "pass stays below",
      "mine goes up",
      "flood goes up",
      "flood goes up | limited",
    ]);
  });
});
