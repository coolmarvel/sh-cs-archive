import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const [kept, lost] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("연결은 양쪽이 든 기록 (NET-001)", () => {
  it("한쪽의 보낼 번호는 늘 상대의 받을 번호와 같다", () => {
    for (const s of kept) {
      expect(s.client!.send).toBe(s.server!.receive);
      expect(s.server!.send).toBe(s.client!.receive);
    }
    expect(kept.at(-1)!.client).toEqual({ send: 1101, receive: 5301 });
  });

  it("케이블을 뽑은 단계에도 기록은 앞 단계 그대로다", () => {
    const cut = kept.findIndex((s) => !s.cable);
    expect(kept[cut].client).toEqual(kept[cut - 1].client);
    expect(kept[cut].server).toEqual(kept[cut - 1].server);
  });

  it("서버가 잊어도 클라이언트의 기록은 RST 가 올 때까지 남는다", () => {
    expect(lost.map((s) => [s.client !== null, s.server !== null])).toEqual([
      [true, true],
      [true, false],
      [true, false],
      [true, false],
      [false, false],
      [false, false],
    ]);
    expect(lost.at(-2)!.packet?.kind).toBe("rst");
  });
});
