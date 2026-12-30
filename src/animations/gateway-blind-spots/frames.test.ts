import { describe as group, expect, it } from "vitest";
import { priority, scenarios, winner, works } from "./frames";

const [blind, track, split] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("대표 게이트웨이가 모르는 것", () => {
  it("바깥쪽이 끊겨도 알림은 그대로라 대표가 바뀌지 않는다", () => {
    expect(blind.map(works)).toEqual([true, false, false, false]);
    expect(blind.every((s) => winner(s) === "R1" && s.active.join() === "R1")).toBe(true);
  });

  it("지켜보다 깎으면 차례가 뒤집히고, 모자라게 깎으면 그대로다", () => {
    expect([priority(track[0], "R1"), priority(track[1], "R1")]).toEqual([150, 90]);
    expect(winner(track[1])).toBe("R2");
    // 새 대표가 나선 순간에도 R1 이 물러날 때까지는 둘이다
    expect(track.map((s) => s.active.join())).toEqual(["R1", "R1", "R1,R2", "R2", "R1"]);
    expect(track.map(works)).toEqual([true, false, false, true, false]);
    expect([priority(track[4], "R1"), winner(track[4])]).toEqual([120, "R1"]);
  });

  it("둘 사이가 끊기면 둘 다 대표가 되고 답이 돌아오지 못한다", () => {
    expect(split.map((s) => s.active.length)).toEqual([1, 1, 2, 2, 2]);
    expect(split.map(works)).toEqual([true, false, false, false, false]);
  });
});
