import { describe, expect, it } from "vitest";
import { ADDR, scenarios } from "./frames";

const [{ frames }] = scenarios("ko");
const states = frames.map((f) => f.state);

describe("NAT 한 왕복 (NET-008)", () => {
  it("나갈 때는 출발지만, 돌아올 때는 목적지만 바꾼다", () => {
    expect(states.filter((s) => s.changed).map((s) => [s.kind, s.changed, s.at])).toEqual([
      ["request", "src", "router"],
      ["reply", "dst", "router"],
    ]);
  });

  it("바꾸기 전에 표에 먼저 적고, 서버가 보는 출발지는 공유기의 주소다", () => {
    const write = states.findIndex((s) => s.table === "write");
    const change = states.findIndex((s) => s.changed === "src");
    expect(write).toBeLessThan(change);
    expect(states.find((s) => s.at === "server")).toMatchObject({
      src: ADDR.router,
      dst: ADDR.server,
    });
  });

  it("마지막에 답장은 처음 보낸 끝점으로 돌아온다", () => {
    expect(states.at(-1)).toMatchObject({ at: "pc", kind: "reply", dst: states[0].src });
  });
});
