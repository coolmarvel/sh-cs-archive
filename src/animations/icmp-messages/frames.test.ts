import { describe as suite, expect, it } from "vitest";
import { describe, scenarios } from "./frames";

suite("icmp-messages frames", () => {
  it("오류 메시지 시나리오는 TTL 1 인용과 새 TTL 64 생성을 보인다", () => {
    const err = scenarios("ko")[0];
    expect(err.frames.length).toBe(4);
    expect(err.frames[2].state.step).toBe("quote");
    expect(describe(err.frames[2].state)).toContain("TTL 1");
  });

  it("오류 금지 시나리오는 질의 허용과 오류, 브로드캐스트, 조각 금지를 다룬다", () => {
    const forbid = scenarios("ko")[1];
    expect(forbid.frames.length).toBe(4);
    expect(forbid.frames[0].state.step).toBe("query");
    expect(forbid.frames[2].state.step).toBe("bcast");
    expect(forbid.frames[3].state.step).toBe("frag");
  });
});
