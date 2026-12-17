import { describe, expect, it } from "vitest";
import { MAC, SERVER_IP, nextHop, scenarios } from "./frames";

const [{ frames }] = scenarios("ko");
const states = frames.map((f) => f.state);

describe("주소가 둘인 이유 (NET-005)", () => {
  it("목적지가 다른 망이면 라우터, 같은 망이면 목적지에게 바로 보낸다", () => {
    expect(nextHop("pc", SERVER_IP)).toBe("router");
    expect(nextHop("router", SERVER_IP)).toBe("server");
  });

  it("구간마다 새 프레임을 쓰고, 적힌 MAC 은 바로 다음에 받을 장비의 것이다", () => {
    const crossed = states.filter((s) => s.moving).map((s) => [s.at, MAC[s.frame!.to]]);
    expect(crossed).toEqual([
      ["router", MAC.router],
      ["server", MAC.server],
    ]);
    expect(new Set(states.flatMap((s) => s.frame?.hop ?? [])).size).toBe(2);
  });

  it("끝에는 버린 프레임이 둘이고 패킷은 서버에 있다", () => {
    expect(states.at(-1)).toMatchObject({ at: "server", frame: null });
    expect(states.at(-1)?.used.map((f) => f.to)).toEqual(["router", "server"]);
  });
});
