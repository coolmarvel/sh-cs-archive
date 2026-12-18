import { describe, expect, it } from "vitest";
import { Port, describe as tell, scenarios } from "./frames";

const states = scenarios("ko")[0].frames.map((f) => f.state);

describe("Address already in use (NET-013)", () => {
  it("같은 주소와 포트에는 하나만, 다른 주소에는 함께 들을 수 있다", () => {
    const port = new Port();
    expect(port.bind(1, "127.0.0.1")).toBe(true);
    expect(port.bind(2, "127.0.0.1")).toBe(false);
    expect(port.bind(2, "192.168.0.20")).toBe(true);
  });

  it("0.0.0.0 은 모든 주소와 부딪친다. 차례를 바꿔도 같다", () => {
    const first = new Port();
    first.bind(1, "192.168.0.20");
    expect(first.bind(3, "0.0.0.0")).toBe(false);
    const all = new Port();
    expect(all.bind(3, "0.0.0.0")).toBe(true);
    expect(all.bind(1, "127.0.0.1")).toBe(false);
  });

  it("실패한 시도는 자리를 바꾸지 않는다", () => {
    expect(states[3].held).toEqual(states[1].held);
    expect(states[6].held).toEqual([{ seat: "127.0.0.1", server: 1 }]);
    expect(tell(states[6])).toContain("Address already in use");
  });

  it("마지막에는 서버 3 이 두 자리를 차지한다", () => {
    expect(states.at(-1)!.held.map((h) => h.server)).toEqual([3, 3]);
  });
});
