import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const [wait, forget] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("TIME-WAIT (NET-001)", () => {
  it("기록이 남아 있으면 다시 온 FIN 에 ACK 로 답하고 시간을 처음부터 잰다", () => {
    expect(wait.map((s) => s.packet?.text ?? null)).toEqual([
      "FIN",
      null,
      "ACK",
      "FIN",
      "ACK",
      null,
      null,
    ]);
    expect(wait[4].left).toBe(1);
    expect(wait.map((s) => s.server)).toEqual([
      "LAST-ACK",
      "LAST-ACK",
      "LAST-ACK",
      "LAST-ACK",
      "CLOSED",
      "CLOSED",
      "CLOSED",
    ]);
    expect(wait.at(-1)).toMatchObject({ client: "CLOSED", left: 0, broken: false });
  });

  it("바로 잊으면 다시 온 FIN 에 RST 로 답해 서버가 리셋으로 끝난다", () => {
    expect(forget.map((s) => s.client)).toEqual([
      "TIME-WAIT",
      "CLOSED",
      "CLOSED",
      "CLOSED",
      "CLOSED",
    ]);
    expect(forget.at(-1)).toMatchObject({ server: "CLOSED", broken: true });
    expect(forget.at(-2)!.packet!.text).toBe("RST");
  });
});
