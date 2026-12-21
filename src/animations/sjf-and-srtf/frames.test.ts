// SJF 와 SRTF 장면의 값 (OS-018, CASE-242).
import { describe, expect, it } from "vitest";
import { FOUR, pictures } from "../scheduling-metrics/model";
import { STREAM, scenarios } from "./frames";

const last = <T>(xs: readonly T[]) => xs[xs.length - 1];

describe("SJF 와 SRTF", () => {
  it("SJF: 시각 1 의 B 는 A 를 밀어내지 못한다, 평균 대기 4", () => {
    const pics = pictures("sjf", FOUR, 12);
    expect(pics.find((p) => p.t === 1)!.running).toBe(0);
    expect(last(pics).waited).toEqual([0, 8, 4, 4]);
    expect(last(pics).avg!.waiting).toBe(4);
    expect(last(pics).preemptions).toBe(0);
  });
  it("SRTF: 시각 1 에 B 가 A 를, 시각 2 에 C 가 B 를 밀어낸다, 시각 3 은 같은 2 에서 먼저 온 B", () => {
    const pics = pictures("srtf", FOUR, 12);
    expect(pics.find((p) => p.t === 1)!.preempted).toBe(0);
    expect(pics.find((p) => p.t === 2)!.preempted).toBe(1);
    const at3 = pics.find((p) => p.t === 3)!;
    expect(at3.remaining[1]).toBe(at3.remaining[3]);
    expect(at3.running).toBe(1);
    expect(last(pics).avg!.waiting).toBe(2.25);
    expect(last(pics).preemptions).toBe(2);
  });
  it("굶는 긴 일: A0-1 B1-3 C3-5 D5-7 A7-11, A 혼자 6 을 기다리고 평균은 1.5", () => {
    const p = last(pictures("srtf", STREAM, 11));
    expect(p.gantt.map((g) => `${STREAM[g.job!].name}${g.start}-${g.end}`).join(" ")).toBe(
      "A0-1 B1-3 C3-5 D5-7 A7-11",
    );
    expect(p.waited).toEqual([6, 0, 0, 0]);
    expect(p.avg!.waiting).toBe(1.5);
  });
  it("문구: 단계 수와 평균 단계", () => {
    const [sjf, srtf, starve] = scenarios("ko");
    expect([sjf, srtf, starve].map((s) => s.frames.length)).toEqual([9, 8, 7]);
    expect(sjf.frames.at(-1)!.caption).toBe(
      "평균 대기 (0 + 8 + 4 + 4) / 4 = 4. FCFS 의 4.75 보다 짧습니다.",
    );
    expect(srtf.frames[6].caption).toContain("선점은 두 번");
    expect(starve.frames[5].caption).toContain("A 는 6 을 기다렸습니다");
  });
});
