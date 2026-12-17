import { describe, expect, it } from "vitest";
import { LAYERS, scenarios } from "./frames";

const [tour, swap] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("OSI 일곱 계층 (NET-002)", () => {
  it("위에서부터 7, 6, 5, 4, 3, 2, 1 을 한 번씩 꺼내고 마지막에는 모두 본 것이 된다", () => {
    expect(LAYERS.map((l) => l.n)).toEqual([7, 6, 5, 4, 3, 2, 1]);
    expect(tour.map((s) => s.at)).toEqual([null, 7, 6, 5, 4, 3, 2, 1, null]);
    expect(tour.at(-1)!.seen).toEqual([7, 6, 5, 4, 3, 2, 1]);
    expect(tour.find((s) => s.at === 4)!.seen).toEqual([7, 6, 5]);
  });

  it("두 층만 바꾸기: 위의 다섯 층은 한 번도 움직이지 않고 아래 둘만 유선에서 무선이 된다", () => {
    expect(swap.map((s) => s.bottom)).toEqual(["wired", "pulled", "ready", "wireless", "wireless"]);
    expect(swap.every((s) => s.at === null)).toBe(true);
    expect(swap.at(-1)!.seen).toEqual([7, 6, 5, 4, 3]);
  });
});
