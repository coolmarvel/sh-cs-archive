import { describe, expect, it } from "vitest";
import { Stream, TAGGED, WRITES, describe as say, frame, scenarios, unframe } from "./frames";

const [compare, framed] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("바이트 흐름과 메시지 (NET-003)", () => {
  it("TCP 는 두 번 쓴 것을 한 번에 읽을 수 있고 UDP 는 보낸 횟수만큼 받는다", () => {
    expect(say(compare[3])).toBe("writes 2 | TCP reads HELLO | UDP receives HEL");
    expect(say(compare[4])).toBe("writes 2 | TCP reads HELLO | UDP receives HEL + LO");
  });

  it("TCP 는 다른 자리에서 끊겨 읽힐 수도 있고 이어 붙이면 같다", () => {
    expect(say(compare[5])).toContain("TCP reads HE + LLO");
    expect(say(compare.at(-1)!)).toContain("UDP keeps each message whole");
  });

  it("길이를 붙이면 어떻게 쪼개 써도 메시지가 그대로 나온다", () => {
    expect(TAGGED.map((c) => c.text).join("")).toBe("3HEL2LO");
    const s = new Stream();
    for (const m of WRITES) s.write(frame(m));
    expect(unframe(s)).toEqual(["HEL", "LO"]);
    expect(say(framed[4])).toContain("messages HEL");
    expect(say(framed.at(-1)!)).toContain("messages HEL, LO");
  });
});
