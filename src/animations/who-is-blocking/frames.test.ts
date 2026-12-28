import { describe, expect, it } from "vitest";
import { chain, jam, scenarios } from "./frames";

const states = (n: number) => scenarios("ko")[n].frames.map((f) => f.state);

describe("CASE-659 누가 막고 있나", () => {
  it("막는 쪽을 끝까지 따라가면 뿌리가 나온다", () => {
    expect(chain(jam(), "T3")).toEqual(["T3", "T2", "T1"]);
    expect(states(0).at(-1)!.root).toBe("T1");
  });

  it("뒤에 선 쪽은 앞에서 기다리는 쪽에도 막힌다", () => {
    expect(jam().blockers("T4")).toEqual(["T2", "T3"]);
  });

  it("가운데를 끊어도 A 는 그대로다", () => {
    const s = states(1);
    expect(s[1].held).toEqual({ A: "T1", B: "T3" });
    expect(s[3].line.A).toEqual(["T5"]);
  });

  it("문장 취소로는 달라지지 않고, 접속을 끊으면 차례로 풀린다", () => {
    const s = states(2);
    expect(s[1].held).toEqual(s[0].held);
    expect(s[2].held).toEqual({ A: "T2", B: "T2" });
    expect(s[3].held).toEqual({ A: null, B: "T3" });
    expect(s[4].held).toEqual({ A: null, B: null });
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([5, 5, 5]);
  });
});
