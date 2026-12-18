import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const [open, old] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const moved = (s: (typeof open)[number]) => s.envelopes.find((e) => e.id === s.now);

describe("3-way 핸드셰이크 (NET-001)", () => {
  it("SYN 1000, SYN+ACK 5000/1001, ACK 1001/5001", () => {
    expect(open.map(moved).flatMap((e) => (e ? [[e.flags, e.seq, e.ack]] : []))).toEqual([
      ["SYN", 1000, null],
      ["SYN+ACK", 5000, 1001],
      ["ACK", 1001, 5001],
    ]);
  });

  it("상태는 RFC 9293 그림 6의 차례대로, 클라이언트가 먼저 ESTABLISHED", () => {
    expect(open.map((s) => [s.client.state, s.server.state])).toEqual([
      ["CLOSED", "LISTEN"],
      ["CLOSED", "LISTEN"],
      ["SYN-SENT", "SYN-RECEIVED"],
      ["SYN-SENT", "SYN-RECEIVED"],
      ["SYN-SENT", "SYN-RECEIVED"],
      ["ESTABLISHED", "SYN-RECEIVED"],
      ["ESTABLISHED", "ESTABLISHED"],
      ["ESTABLISHED", "ESTABLISHED"],
    ]);
    expect(open.at(-1)).toMatchObject({
      client: { mine: 1000, confirmed: true, peer: 5000 },
      server: { mine: 5000, confirmed: true, peer: 1000 },
      done: true,
    });
  });

  it("옛 SYN 700에는 701로 답하고, RST 뒤 서버는 LISTEN, 새 SYN 에는 1001", () => {
    expect(old.map(moved).map((e) => e && [e.id, e.seq, e.ack])).toEqual([
      undefined,
      ["syn", 1000, null],
      ["old", 700, null],
      ["old-answer", 5000, 701],
      ["rst", 701, null],
      ["syn", 1000, null],
      ["syn-ack", 5000, 1001],
      ["ack", 1001, 5001],
      undefined,
    ]);
    const rst = old.find((s) => s.now === "rst")!;
    expect(rst.server).toMatchObject({ state: "LISTEN", peer: null });
    expect(rst.client.state).toBe("SYN-SENT");
    expect([old.at(-1)!.client.state, old.at(-1)!.server.state]).toEqual([
      "ESTABLISHED",
      "ESTABLISHED",
    ]);
  });
});
