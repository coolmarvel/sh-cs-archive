import { describe, expect, it } from "vitest";
import { PortTable, scenarios } from "./frames";

const [{ frames }] = scenarios("ko");
const states = frames.map((f) => f.state);

describe("NAPT: 같은 포트를 쓴 두 PC (NET-008)", () => {
  it("먼저 온 A 는 50000 을 그대로, B 는 다른 포트 3732 를 받는다", () => {
    expect(states.at(-1)?.rows).toEqual({
      A: { inside: 50000, outside: 50000 },
      B: { inside: 50000, outside: 3732 },
    });
  });

  it("바깥 포트 하나는 한 주인만 갖는다", () => {
    const table = new PortTable();
    const a = table.assign("A", 50000);
    const b = table.assign("B", 50000);
    expect(a).not.toBe(b);
    expect([table.find(a), table.find(b)]).toEqual(["A", "B"]);
  });

  it("겹치는 단계는 한 번이고, 답장은 저마다 안쪽 포트 50000 으로 돌아온다", () => {
    expect(states.filter((s) => s.clash)).toHaveLength(1);
    expect(states.at(-1)?.packets).toEqual({
      A: { at: "pc", port: 50000, reply: true },
      B: { at: "pc", port: 50000, reply: true },
    });
  });
});
