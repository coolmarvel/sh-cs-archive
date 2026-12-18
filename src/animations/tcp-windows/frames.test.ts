import { describe as group, expect, it } from "vitest";
import { PIECES, SLOTS, describe, scenarios } from "./frames";

group("흐름 제어와 혼잡 제어 (NET-014)", () => {
  const [receiver, road] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

  it("받는 창은 언제나 받는 버퍼의 빈칸 수이고, 조각을 하나도 잃지 않는다", () => {
    expect(receiver.map((s) => s.rwnd)).toEqual([null, 4, 0, 2, 0, 2]);
    for (const s of receiver.slice(1)) {
      expect(s.rwnd).toBe(SLOTS - s.at.filter((p) => p === "middle").length);
      expect(s.at).not.toContain("lost");
    }
  });

  it("길이 좁으면 받는 창 8 을 다 써서 넷을 잃고, 혼잡 창 4 로는 잃지 않는다", () => {
    expect(road[1].at.filter((p) => p === "lost")).toHaveLength(PIECES - SLOTS);
    expect(road[2].rwnd).toBe(8);
    expect(Math.min(road[4].rwnd!, road[4].cwnd!)).toBe(4);
    expect(road[4].at.filter((p) => p === "middle")).toHaveLength(4);
    expect(road.at(-1)!.at.every((p) => p === "done")).toBe(true);
  });

  it("말로 옮긴 글에 조각의 자리와 두 창이 있다", () => {
    expect(describe(road[1])).toBe(
      "to send none | router queue 1, 2, 3, 4 | arrived none | lost 5, 6, 7, 8 | rwnd 8 | cwnd -",
    );
  });
});
