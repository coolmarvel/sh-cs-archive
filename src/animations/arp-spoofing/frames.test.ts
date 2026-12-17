import { describe, expect, it } from "vitest";
import { NEW_ROUTER_MAC, OTHER_MAC, ROUTER_MAC, merge, scenarios } from "./frames";

const [honest, fake, fixed] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("ARP 의 덮어쓰기 (NET-005)", () => {
  it("고정 줄이 아니면 누가 보냈든 새 MAC 으로 바뀐다", () => {
    expect(merge({ mac: ROUTER_MAC, permanent: false }, OTHER_MAC).mac).toBe(OTHER_MAC);
    expect(merge({ mac: ROUTER_MAC, permanent: true }, OTHER_MAC).mac).toBe(ROUTER_MAC);
  });

  it("정직한 알림이면 데이터가 새 라우터를 따라간다", () => {
    expect(honest[0].data).toBe("router");
    expect(honest.at(-1)).toMatchObject({ cache: { mac: NEW_ROUTER_MAC }, data: "other" });
  });

  it("거짓 답이면 같은 규칙으로 데이터가 다른 PC 로 간다", () => {
    expect(fake.map((s) => s.cache.mac)).toEqual([ROUTER_MAC, ROUTER_MAC, OTHER_MAC, OTHER_MAC]);
    expect(fake.at(-1)?.data).toBe("other");
  });

  it("고정 줄은 거짓 답을 물리치고 데이터는 라우터로 간다", () => {
    expect(fixed[2].claim).toEqual({ mac: OTHER_MAC, refused: true });
    expect(fixed.at(-1)).toMatchObject({ cache: { mac: ROUTER_MAC }, data: "router" });
  });
});
