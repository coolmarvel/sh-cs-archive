import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const [four, three, both] = scenarios("ko").map((s) => s.frames.map((f) => f.state));
const states = (list: typeof four) => list.map((s) => `${s.client} ${s.server}`);
const pipes = (list: typeof four) => list.map((s) => `${s.pipes.client} ${s.pipes.server}`);

describe("FIN: 연결 끊기 (NET-001)", () => {
  it("하나씩 닫기: 위쪽이 닫힌 뒤에도 서버는 데이터를 보낸다", () => {
    expect(states(four)).toEqual([
      "ESTABLISHED ESTABLISHED",
      "FIN-WAIT-1 CLOSE-WAIT",
      "FIN-WAIT-1 CLOSE-WAIT",
      "FIN-WAIT-2 CLOSE-WAIT",
      "FIN-WAIT-2 CLOSE-WAIT",
      "TIME-WAIT LAST-ACK",
      "TIME-WAIT CLOSED",
      "TIME-WAIT CLOSED",
      "CLOSED CLOSED",
    ]);
    expect(pipes(four)).toEqual([
      "open open",
      "closing open",
      "closing open",
      "closed open",
      "closed open",
      "closed closing",
      "closed closed",
      "closed closed",
      "closed closed",
    ]);
  });

  it("세 조각: 서버의 ACK 와 FIN 이 함께 가서 두 관이 세 번 만에 닫힌다", () => {
    expect(three.flatMap((s) => s.mail.map((m) => m.text))).toEqual(["FIN", "FIN+ACK", "ACK"]);
    expect(pipes(three).at(-1)).toBe("closed closed");
  });

  it("동시에 닫기: 둘 다 CLOSING 을 거쳐 둘 다 TIME-WAIT", () => {
    expect(states(both)).toEqual([
      "ESTABLISHED ESTABLISHED",
      "CLOSING CLOSING",
      "CLOSING CLOSING",
      "TIME-WAIT TIME-WAIT",
      "CLOSED CLOSED",
    ]);
  });
});
