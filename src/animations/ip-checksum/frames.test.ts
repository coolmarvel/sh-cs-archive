import { describe, expect, it } from "vitest";
import { hex } from "../ipv4-header/model";
import { SUM_WORD, TTL_WORD, bits, scenarios } from "./frames";

const [made, hop] = scenarios("ko").map((s) => s.frames.map((f) => f.state));

describe("IP 헤더 체크섬 (NET-004, CASE-029)", () => {
  it("합 C354 를 뒤집은 3CAB 가 체크섬이고, 함께 더하면 비트가 모두 1 이다", () => {
    expect(made[1].sum).toBe(0xc354);
    expect(made[3].words[SUM_WORD]).toBe(0x3cab);
    expect(bits(made[4].sum!)).toBe("1".repeat(16));
  });

  it("비트 하나가 망가지면 등 하나가 꺼지고 통과하지 못한다", () => {
    expect(bits(made[5].sum!)).toBe("1111111111101111");
    expect(made[5].verdict).toBe("fail");
    expect(made[6]).toMatchObject({ sum: 0xffff, verdict: "pass", words: made[4].words });
  });

  it("TTL 만 줄이면 합이 0x0100 모자라고, 체크섬이 그만큼 늘어 되살아난다", () => {
    expect(hop[1].sum).toBe(0xffff - 0x0100);
    expect(hop[3].words[SUM_WORD] - hop[1].words[SUM_WORD]).toBe(0x0100);
    expect(hop[3].sum).toBe(0xffff);
  });

  it("라우터마다 TTL 단어와 체크섬만 바뀐다", () => {
    expect(hop.map((s) => hex(s.words[TTL_WORD], 4) + " " + hex(s.words[SUM_WORD], 4))).toEqual([
      "4006 3CAB",
      "3F06 3CAB",
      "3F06 3CAB",
      "3F06 3DAB",
      "3E06 3EAB",
      "3D06 3FAB",
    ]);
    const rest = (i: number) => hop[i].words.filter((_, j) => j !== TTL_WORD && j !== SUM_WORD);
    expect(rest(5)).toEqual(rest(0));
    expect(hop.map((s) => s.verdict)).toEqual(["pass", null, "fail", "pass", "pass", "pass"]);
  });
});
