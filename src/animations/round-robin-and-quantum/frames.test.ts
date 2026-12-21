// 라운드 로빈과 퀀텀 장면의 값 (OS-018, CASE-243).
import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const ko = scenarios("ko");
const lastState = (i: number) => ko[i].frames.at(-1)!.state;

describe("라운드 로빈과 퀀텀", () => {
  it("퀀텀 2: 평균 대기 4.5, 응답 1.75, 선점 3, 시각 2 에 C 가 A 앞에 선다", () => {
    expect(lastState(0).avg).toEqual({ waiting: 4.5, turnaround: 7.5, response: 1.75 });
    expect(lastState(0).preemptions).toBe(3);
    const at2 = ko[0].frames.find((f) => f.state.t === 2)!.state;
    expect(at2.queue).toEqual([2, 0]);
  });
  it("퀀텀 1: 평균 응답 0.75, 선점 6, 시각 10 과 11 은 새 퀀텀(선점 아님)", () => {
    expect(lastState(1).avg!.response).toBe(0.75);
    expect(lastState(1).preemptions).toBe(6);
    const s10 = ko[1].frames.find((f) => f.state.t === 10)!.state;
    expect(s10.preempted).toBeNull();
    expect(s10.queue).toEqual([]);
    expect(ko[1].frames).toHaveLength(14);
  });
  it("퀀텀 6: 선점 0, 간트 차트가 FCFS 의 A0-6 B6-9 C9-10 D10-12", () => {
    const s = lastState(2);
    expect(s.preemptions).toBe(0);
    expect(s.gantt.map((g) => `${s.jobs[g.job!].name}${g.start}-${g.end}`).join(" ")).toBe(
      "A0-6 B6-9 C9-10 D10-12",
    );
    expect(s.avg!.waiting).toBe(4.75);
  });
  it("상태에 퀀텀이 들어 있고 시나리오마다 같다", () => {
    expect(ko.map((s) => [...new Set(s.frames.map((f) => f.state.quantum))])).toEqual([
      [2],
      [1],
      [6],
    ]);
  });
});
