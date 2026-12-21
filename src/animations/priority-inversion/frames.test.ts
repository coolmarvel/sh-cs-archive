// 우선순위 역전과 상속 장면의 값 (OS-018, CASE-246).
import { describe, expect, it } from "vitest";
import { events, scenarios, simulate } from "./frames";

const line = (inherit: boolean) =>
  simulate(inherit)
    .at(-1)!
    .gantt.map((g) => g ?? "-")
    .join("");

describe("우선순위 역전", () => {
  it("상속 없음: L L H M M M M L L L H H L, H 는 잠금을 7 기다리고 그 가운데 4 가 M 몫", () => {
    expect(line(false)).toBe("LLHMMMMLLLHHL");
    const last = simulate(false).at(-1)!;
    expect(last.hWait).toBe(7);
    // H 가 막힌 3 ~ 10 사이에 M 이 돈 칸
    expect(last.gantt.slice(3, 10).filter((g) => g === "M")).toHaveLength(4);
  });
  it("상속: L 이 잠금을 쥔 동안 30 으로 돌아 H 는 3 만 기다린다", () => {
    expect(line(true)).toBe("LLHLLLHHMMMML");
    const ms = simulate(true);
    expect(ms.at(-1)!.hWait).toBe(3);
    const t3 = ms.find((m) => m.t === 3)!;
    expect(t3.prio).toEqual({ L: 30, M: 20, H: 30 });
    expect(t3.running).toBe("L");
    expect(t3.blocked).toEqual(["H"]);
    // 잠금을 놓으면 원래 10 으로
    expect(ms.find((m) => m.t === 6)!.prio.L).toBe(10);
  });
  it("잠금을 놓으면 기다리던 H 가 바로 넘겨받는다", () => {
    const t10 = simulate(false).find((m) => m.t === 10)!;
    expect(t10.holder).toBe("H");
    expect(t10.running).toBe("H");
    expect(t10.lockRow.slice(1, 10).every((g) => g === "L")).toBe(true);
  });
  it("두 시나리오 모두 13 에 끝나고, 끝 단계는 같은 그림에 정리만 더한다", () => {
    for (const inherit of [false, true]) expect(events(simulate(inherit)).at(-1)!.t).toBe(13);
    const [none, inh] = scenarios("ko");
    for (const s of [none, inh]) {
      const [a, b] = s.frames.slice(-2);
      expect({ ...b.state, summary: false }).toEqual(a.state);
      expect(b.state.summary).toBe(true);
    }
    expect(none.frames.at(-1)!.caption).toContain("7 가운데 4 는");
  });
});
