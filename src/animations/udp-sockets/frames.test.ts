import { describe, expect, it } from "vitest";
import { Mailbox, scenarios } from "./frames";

const states = (n: number) => scenarios("ko")[n].frames.map((f) => f.state);

describe("UDP 소켓 (NET-013)", () => {
  it("소켓 하나가 여러 상대의 편지를 온 차례로 받는다", () => {
    expect(states(0)[2].box.map((l) => l.from)).toEqual(["A", "B", "C"]);
    expect(states(0)[3].inHand?.from).toBe("A");
    expect(states(0)[3].box.map((l) => l.from)).toEqual(["B", "C"]);
  });

  it("connect 한 소켓은 다른 상대의 편지를 받지 않는다", () => {
    const box = new Mailbox();
    box.peer = "A";
    expect(box.arrive({ id: "x", from: "B" })).toBe(false);
    expect(box.arrive({ id: "y", from: "A" })).toBe(true);
    expect(states(1).at(-2)!.dropped?.from).toBe("B");
    expect(
      states(1)
        .at(-1)!
        .box.map((l) => l.from),
    ).toEqual(["A"]);
  });

  it("비어 있으면 꺼낼 것이 없다", () => {
    expect(new Mailbox().receive()).toBeNull();
  });
});
