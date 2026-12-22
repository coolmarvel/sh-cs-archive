import { describe, expect, it } from "vitest";
import { runIf, runWhile, scenarios } from "./frames";

describe("mesa-semantics-and-while frames", () => {
  it("if 시나리오에서는 C2 가 A 를 먼저 가져간 뒤 C1 이 빈 버퍼에서 꺼내 언더플로가 난다", () => {
    const states = runIf();
    expect(states[6].item).toBeNull();
    expect(states[6].done.C2).toBe(true);
    expect(states[7].owner).toBe("C1");
    expect(states[8].underflow).toBe(true);
  });

  it("while 시나리오에서는 같은 순서에서 C1 이 다시 확인하고 cv 로 돌아가 언더플로가 없다", () => {
    const states = runWhile();
    expect(states[8].spot.C1).toBe("cv");
    expect(states[8].owner).toBeNull();
    expect(states[8].rechecked).toBe(true);
    for (const s of states) expect(s.underflow).toBe(false);
  });

  it("두 언어의 시나리오와 단계 수가 같다", () => {
    const ko = scenarios("ko");
    const en = scenarios("en");
    expect(ko).toHaveLength(2);
    expect(ko.map((s) => s.frames.length)).toEqual(en.map((s) => s.frames.length));
  });
});
