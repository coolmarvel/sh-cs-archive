import { describe, expect, it } from "vitest";
import { ADDR, Nat, scenarios } from "./frames";

const [go, come] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("NAT 뒤의 NAT (NET-008)", () => {
  it("나갈 때 두 번 바뀌고, 답장은 거꾸로 두 번 되돌아온다", () => {
    expect(go.flatMap((s) => (s.packet ? [`${s.packet.band} ${s.packet.value}`] : []))).toEqual([
      `home ${ADDR.pc}`,
      `isp ${ADDR.home}`,
      `net ${ADDR.cgn}`,
      `net ${ADDR.cgn}`,
      `isp ${ADDR.home}`,
      `home ${ADDR.pc}`,
    ]);
  });

  it("집의 규칙만으로는 CGN 에서 막히고, 두 곳에 길이 있어야 PC 의 80번에 닿는다", () => {
    expect(come.find((s) => s.blocked)).toMatchObject({
      homeRule: true,
      cgnRule: false,
      packet: { band: "net" },
    });
    expect(come.at(-1)).toMatchObject({
      homeRule: true,
      cgnRule: true,
      packet: { band: "home", value: `${ADDR.pc}:80` },
    });
  });

  it("표에 없는 바깥 끝점은 안쪽을 모른다", () => {
    const nat = new Nat(ADDR.cgn);
    expect(nat.in(ADDR.cgn)).toBeNull();
    nat.out(ADDR.home);
    expect(nat.in(ADDR.cgn)).toBe(ADDR.home);
  });
});
