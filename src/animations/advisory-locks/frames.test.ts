import { describe, expect, it } from "vitest";
import { NameLock, scenarios } from "./frames";

const states = (n: number) => scenarios("ko")[n].frames.map((f) => f.state);

describe("CASE-663 이름으로 잡는 잠금", () => {
  it("남이 가진 이름은 기다리지 않고 거절받고, 돌려주면 받는다", () => {
    const lock = new NameLock();
    expect(lock.ask("A")).toBe(true);
    expect(lock.ask("B")).toBe(false);
    lock.free("B");
    expect(lock.holder).toBe("A");
    lock.free("A");
    expect(lock.ask("B")).toBe(true);
  });

  it("둘 다 하면 두 통, 이름을 잡으면 한 통이다", () => {
    expect([0, 1, 2].map((n) => states(n).at(-1)!.sent)).toEqual([["A", "B"], ["A"], ["B"]]);
  });

  it("이름을 쓰는 장면에서는 이름을 가진 쪽만 보낸다", () => {
    for (const n of [1, 2]) for (const s of states(n)) if (s.sends) expect(s.holder).toBe(s.sends);
  });

  it("가진 채 꺼지면 접속이 끊긴 다음에 풀린다", () => {
    const s = states(2);
    expect(s.map((x) => x.holder)).toEqual(["A", "A", null, "B", "B"]);
    expect(s[1].cut).toBe("A");
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([4, 5, 5]);
  });
});
