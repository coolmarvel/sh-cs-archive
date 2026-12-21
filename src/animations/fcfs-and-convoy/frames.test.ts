// FCFS 와 호위 효과 장면의 값 (OS-018, CASE-241).
import { describe, expect, it } from "vitest";
import { FOUR, pictures } from "../scheduling-metrics/model";
import { LONG_FIRST, SHORT_FIRST, scenarios } from "./frames";

const last = <T>(xs: readonly T[]) => xs[xs.length - 1];
const chart = (jobs: typeof FOUR) =>
  last(pictures("fcfs", jobs, 12))
    .gantt.map((g) => `${g.job === null ? "-" : jobs[g.job].name}${g.start}-${g.end}`)
    .join(" ");

describe("FCFS 와 호위 효과", () => {
  it("도착 순서대로: A0-6 B6-9 C9-10 D10-12, 대기 0, 5, 7, 7, 평균 4.75", () => {
    expect(chart(FOUR)).toBe("A0-6 B6-9 C9-10 D10-12");
    const p = last(pictures("fcfs", FOUR, 12));
    expect(p.waited).toEqual([0, 5, 7, 7]);
    expect(p.avg!.waiting).toBe(4.75);
    expect(pictures("fcfs", FOUR, 12).map((q) => q.t)).toEqual([0, 1, 2, 3, 6, 9, 10, 12, 12]);
  });
  it("버스트 1 인 C 가 7 을 기다린다: 할 일보다 기다림이 일곱 배", () => {
    const p = last(pictures("fcfs", FOUR, 12));
    expect(p.waited[2] / p.jobs[2].burst).toBe(7);
  });
  it("함께 와도 차례만 바꾸면: 긴 일이 앞 6.25, 짧은 일이 앞 2.5", () => {
    expect(last(pictures("fcfs", LONG_FIRST, 12)).avg!.waiting).toBe(6.25);
    expect(last(pictures("fcfs", SHORT_FIRST, 12)).avg!.waiting).toBe(2.5);
    expect(chart(SHORT_FIRST)).toBe("C0-1 D1-3 B3-6 A6-12");
  });
  it("세 시나리오 모두 끝나는 시각은 12 로 같다 (CPU 가 한 일의 합)", () => {
    for (const jobs of [FOUR, LONG_FIRST, SHORT_FIRST])
      expect(last(pictures("fcfs", jobs, 12)).t).toBe(12);
  });
  it("문구: 평균 단계는 식을 그대로 보인다", () => {
    const [arriving, long, short] = scenarios("ko");
    expect(arriving.frames.at(-1)!.caption).toBe("평균 대기는 (0 + 5 + 7 + 7) / 4 = 4.75 입니다.");
    expect(arriving.frames[5].caption).toContain("7 을 기다렸습니다");
    expect(long.frames).toHaveLength(6);
    expect(short.frames).toHaveLength(6);
    expect(scenarios("en").map((s) => s.label)).toEqual([
      "As they arrive",
      "Long job first",
      "Short job first",
    ]);
  });
});
