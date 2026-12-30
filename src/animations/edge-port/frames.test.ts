import { describe, expect, it } from "vitest";
import { FORWARD_DELAY } from "../stp-waiting/timer";
import { MEASURED, askedBy, scenarios } from "./frames";

const [plain, edge, guard] = scenarios("ko").map(({ frames }) => frames.map((f) => f.state));

describe("CASE-715 엣지 포트와 BPDU 가드", () => {
  it("3초마다 묻는 PC 는 33초에 열두 번째를 묻는다. 실험의 횟수와 같다", () => {
    expect([0, 2.9, 3, 15, 29.9, 30, 33].map(askedBy)).toEqual([1, 1, 2, 6, 10, 11, 12]);
    expect(askedBy(MEASURED.plain.seconds)).toBe(MEASURED.plain.asked);
    expect(askedBy(MEASURED.edge.seconds)).toBe(MEASURED.edge.asked);
  });

  it("실험에서도 전달이 되기 전에는 주소를 받지 못했다", () => {
    expect(MEASURED.plain.seconds).toBeGreaterThan(2 * FORWARD_DELAY);
    expect(MEASURED.edge.seconds).toBeLessThan(1);
  });

  it("장면: 듣기와 배우기에서는 물음이 버려지고, 전달과 엣지에서만 서버에 닿는다", () => {
    for (const { word, port } of [...plain, ...edge])
      if (word?.what === "ask")
        expect(word.lost ?? false).toBe(port === "listening" || port === "learning");
    expect(plain.map((s) => s.asked)).toEqual([0, 1, 6, 12, 12]);
  });

  it("장면: 가드가 켜지면 포트가 꺼지고 루트는 바뀌지 않는다", () => {
    expect(guard.map((s) => `${s.root} ${s.port}`)).toEqual([
      "1 edge",
      "1 edge",
      "9 forwarding",
      "1 off",
      "1 edge",
    ]);
  });
});
