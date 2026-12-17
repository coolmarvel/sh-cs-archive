import { describe, expect, it } from "vitest";
import { PC_IP, PUBLIC_IP, findRoute, scenarios } from "./frames";

const [{ frames }] = scenarios("ko");
const states = frames.map((f) => f.state);

describe("사설 주소와 공인 주소 (NET-008)", () => {
  it("사설 주소로 가는 답장은 길이 없어 버려진다", () => {
    const lost = states.filter((s) => s.lost);
    expect(lost).toHaveLength(1);
    expect(lost[0]).toMatchObject({ routers: false, packet: { kind: "reply", home: PC_IP } });
    expect(findRoute(PC_IP, new Map([[PUBLIC_IP.ours, "ours" as const]]))).toBeNull();
  });

  it("두 집의 공인 주소는 서로 다르고, 서버는 공인 주소를 본다", () => {
    expect(PUBLIC_IP.ours).not.toBe(PUBLIC_IP.next);
    const seen = states.filter((s) => s.packet?.kind === "request" && s.packet.at === "server");
    expect(seen.map((s) => s.packet?.home)).toEqual([PC_IP, PUBLIC_IP.ours]);
  });

  it("공유기가 생긴 뒤의 답장은 우리 집 PC 에 닿고, 끝에 두 집을 함께 본다", () => {
    expect(states.at(-1)).toMatchObject({ routers: true, packet: null });
    expect(states.at(-2)).toMatchObject({
      routers: true,
      lost: false,
      packet: { kind: "reply", at: "pc", home: PC_IP },
    });
  });
});
