// 리눅스 공정 스케줄러 장면의 값 (OS-018, CASE-248).
import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const [equal, nice5, groups] = scenarios("ko");
const names = (s: typeof equal) =>
  s.frames
    .slice(1, -1)
    .map((f) => f.state.tasks[f.state.ran!].name)
    .join(" ");

describe("공정 스케줄러 장면", () => {
  it("nice 0 둘: A B A B A B, 9 ms 씩", () => {
    expect(names(equal)).toBe("A B A B A B");
    expect(equal.frames.at(-1)!.state.cpu).toEqual([9, 9]);
  });
  it("nice 0 과 5: A B A A A B A A, 18 ms 대 6 ms (75 대 25), B 의 vruntime 은 9.2 와 18.3", () => {
    expect(names(nice5)).toBe("A B A A A B A A");
    expect(nice5.frames.at(-1)!.state.cpu).toEqual([18, 6]);
    expect(nice5.frames[2].state.vruntime[1]).toBe("9.2");
    expect(nice5.frames[6].state.vruntime[1]).toBe("18.3");
    expect(nice5.frames[2].caption).toContain("9.2 늘었습니다");
  });
  it("컨테이너 둘: X1 과 Y 의 넷이 번갈아, X1 12 ms, 나머지 3 ms 씩", () => {
    expect(names(groups)).toBe("X1 Y1 X1 Y2 X1 Y3 X1 Y4");
    expect(groups.frames.at(-1)!.state.cpu).toEqual([12, 3, 3, 3, 3]);
    expect(groups.frames.at(-1)!.state.groupVruntime).toEqual(["12", "12"]);
  });
  it("눈금 끝은 시나리오마다 하나로 정해져 있다", () => {
    for (const s of [equal, nice5, groups])
      expect(new Set(s.frames.map((f) => f.state.scale)).size).toBe(1);
    expect([equal, nice5, groups].map((s) => s.frames[0].state.scale)).toEqual([10, 20, 20]);
  });
});
