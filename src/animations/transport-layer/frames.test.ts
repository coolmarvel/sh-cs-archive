import { describe, expect, it } from "vitest";
import { describe as say, programFor, scenarios } from "./frames";

const steps = scenarios("ko")[0].frames.map((f) => f.state);

describe("전송 계층: 포트로 프로그램 찾기 (NET-003)", () => {
  it("IP 주소까지만 알 때는 누구의 것인지 모르고, 포트를 읽어야 찾는다", () => {
    expect(steps[3]).toMatchObject({ ask: true, found: null });
    expect(steps[4]).toMatchObject({ ask: false, found: "chat", packet: { port: 9000 } });
  });

  it("세 패킷은 포트대로 채팅 서버, 웹 서버, DNS 서버에 간다", () => {
    expect(steps.at(-1)?.got).toEqual(["chat", "web", "dns"]);
    expect(say(steps.at(-1)!)).toContain("delivered: chat, web, dns | same address, three ports");
  });

  it("번호가 같아도 프로토콜이 다르면 다른 줄이다", () => {
    expect(programFor("UDP", 53)).toBe("dns");
    expect(programFor("TCP", 53)).toBeUndefined();
  });
});
