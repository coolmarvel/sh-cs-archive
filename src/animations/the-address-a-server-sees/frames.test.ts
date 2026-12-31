import { describe as group, expect, it } from "vitest";
import { ADDRESS, FAKE, PEER, firstLine, receive, scenarios } from "./frames";

const [same, told, broken] = scenarios("ko").map(({ frames }) => frames.map(({ state }) => state));

group("서버가 보는 손님의 주소", () => {
  it("약속이 없으면 장비의 주소가, 있으면 첫 줄의 주소가 남는다", () => {
    expect(receive(false, null)).toEqual({ address: PEER, verdict: "ok" });
    expect(receive(true, firstLine(ADDRESS.a))).toEqual({ address: ADDRESS.a, verdict: "ok" });
    expect(same.at(-1)?.log).toEqual([PEER, PEER]);
    expect(told.at(-1)?.log).toEqual([ADDRESS.a, ADDRESS.b]);
  });

  it("한쪽만 약속을 켜면 거절하거나 끊는다", () => {
    expect(receive(false, firstLine(ADDRESS.a)).verdict).toBe("400");
    expect(receive(true, null).verdict).toBe("cut");
    expect(broken.slice(0, 2).map((s) => [s.verdict, ...s.log])).toEqual([
      ["400", PEER],
      ["cut", PEER],
    ]);
  });

  it("지어낸 첫 줄도 그대로 믿는다", () => {
    expect(broken.at(-1)?.log).toEqual([PEER, FAKE]);
  });

  it("첫 줄은 규격이 정한 107바이트를 넘지 않는다", () => {
    expect(firstLine("255.255.255.255", 65535).length + 2).toBeLessThanOrEqual(107);
  });
});
