// 우선순위와 기아, 에이징 장면의 값 (OS-018, CASE-244).
import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const [starve, aging] = scenarios("ko");
const at = (frames: typeof starve.frames, t: number) => frames.find((f) => f.state.t === t)!.state;

describe("우선순위와 에이징", () => {
  it("에이징 없음: A0-1 B1-4 C4-7 D7-10 A10-12, A 의 대기 9", () => {
    const s = starve.frames.at(-1)!.state;
    expect(s.gantt.map((g) => `${s.jobs[g.job!].name}${g.start}-${g.end}`).join(" ")).toBe(
      "A0-1 B1-4 C4-7 D7-10 A10-12",
    );
    expect(s.waited).toEqual([9, 0, 1, 1]);
    expect(s.prio).toEqual([3, 1, 1, 1]);
  });
  it("에이징 2: A 의 수가 3, 2, 1, 0 으로 줄고 시각 7 에 D 보다 먼저 돈다, 대기 6", () => {
    expect([1, 3, 5, 7].map((t) => at(aging.frames, t).prio[0])).toEqual([3, 2, 1, 0]);
    expect(at(aging.frames, 7).running).toBe(0);
    expect(at(aging.frames, 5).preempted).toBeNull();
    expect(at(aging.frames, 8).prio[3]).toBe(0);
    expect(aging.frames.at(-1)!.state.waited).toEqual([6, 0, 1, 3]);
  });
  it("시각 1 에 B 가 A 를 밀어내고, 같은 우선순위끼리는 밀어내지 않는다", () => {
    expect(at(starve.frames, 1).preempted).toBe(0);
    expect(at(starve.frames, 3).running).toBe(1);
    expect(starve.frames.at(-1)!.state.preemptions).toBe(1);
  });
  it("문구에 적은 숫자가 그림과 같다", () => {
    expect(starve.frames[7].caption).toContain("A 는 9 를 기다렸습니다");
    expect(aging.frames[8].caption).toContain("6 을 기다렸습니다");
    expect(aging.frames.at(-1)!.caption).toBe(
      "에이징 덕분에 A 의 대기가 9 에서 6 으로 줄었습니다.",
    );
  });
});
