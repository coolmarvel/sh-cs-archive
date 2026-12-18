import { describe, expect, it } from "vitest";
import { Receiver, describe as say, scenarios } from "./frames";

const steps = scenarios("ko")[0].frames.map((f) => f.state);

describe("순서 번호와 확인 응답 (NET-003)", () => {
  it("1, 2, 5, 4, 3 순서로 오면 ACK 는 2, 3, 3, 3, 6 이다", () => {
    expect(steps.slice(2).map((s) => s.arrived)).toEqual([1, 2, 5, 4, 3]);
    expect(steps.slice(2).map((s) => s.ack?.value)).toEqual([2, 3, 3, 3, 6]);
    expect(steps.slice(2).map((s) => s.ack?.again)).toEqual([false, false, true, true, false]);
  });

  it("앞 번호가 빈 동안 앱은 읽지 못하고, 채워지면 한꺼번에 보낸 순서대로 읽는다", () => {
    expect(steps.map((s) => s.app)).toEqual(["", "", "H", "HE", "HE", "HE", "HELLO"]);
    expect(steps[5].held).toEqual([4, 5]);
    expect(say(steps[6])).toBe("byte 3 arrived | expecting 6 | held none | ACK 6 | app read HELLO");
  });

  it("여섯째 자리는 HELLO 다음 바이트의 자리라 끝까지 비어 있다", () => {
    expect(say(steps[1])).toContain("place 6 is for the byte after HELLO");
    expect(steps.every((s) => s.next <= 6 && !s.held.includes(6))).toBe(true);
  });

  it("이미 받은 번호가 다시 와도 앱에 두 번 넘기지 않는다", () => {
    const r = new Receiver();
    r.receive(1);
    expect(r.receive(1)).toBe(2);
    expect(r.app).toBe("H");
  });
});
