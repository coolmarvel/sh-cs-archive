import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const tracks = scenarios("ko").map((s) => s.frames[0].state.track);

describe("TCP 상태 (NET-001)", () => {
  it("세 길이 RFC 9293 의 상태 전이를 따른다", () => {
    expect(tracks).toEqual([
      ["CLOSED", "SYN-SENT", "ESTABLISHED", "FIN-WAIT-1", "FIN-WAIT-2", "TIME-WAIT", "CLOSED"],
      ["LISTEN", "SYN-RECEIVED", "ESTABLISHED", "CLOSE-WAIT", "LAST-ACK", "CLOSED"],
      ["ESTABLISHED", "FIN-WAIT-1", "CLOSING", "TIME-WAIT", "CLOSED"],
    ]);
  });

  it("세 길을 합치면 열한 상태가 모두 나온다", () => {
    expect(new Set(tracks.flat()).size).toBe(11);
  });

  it("말은 한 번에 한 칸씩 나아간다", () => {
    for (const s of scenarios("en"))
      expect(s.frames.map((f) => f.state.at)).toEqual(s.frames.map((_, i) => i));
  });
});
