// MLFQ 장면의 값 (OS-018, CASE-247).
import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";

const [short, game, count] = scenarios("ko");
const at = (frames: typeof short.frames, t: number) => frames.find((f) => f.state.t === t)!.state;

describe("MLFQ 장면", () => {
  it("짧은 일: B 는 맨 위에서 5 ~ 7 에 끝나고, A 는 0, 3, 8 에 층이 바뀐다", () => {
    const end = short.frames.at(-1)!.state;
    expect(end.finish).toEqual([10, 7]);
    expect(end.gantt.map((g) => `${g.job}${g.level}`).join(" ")).toBe(
      "00 00 00 01 01 10 10 01 02 02",
    );
    expect(at(short.frames, 5).preempted).toBe(0);
  });
  it("옛 규칙: G 는 맨 위에만 있고, 시각 3 부터 11 칸 가운데 8 칸을 쓰고 14 에 끝난다", () => {
    const end = game.frames.at(-1)!.state;
    expect(end.finish).toEqual([20, 14]);
    expect(end.gantt.slice(3, 14).filter((g) => g.job === 1)).toHaveLength(8);
    expect(game.frames.filter((f) => f.state.reset.includes(1)).map((f) => f.state.t)).toEqual([
      5, 8, 11,
    ]);
  });
  it("규칙 4: 시각 5 에 G 의 쓴 시간 2 가 남고, G 는 20 에 끝난다", () => {
    expect(at(count.frames, 5).used[1]).toBe(2);
    expect(at(game.frames, 5).used[1]).toBe(0);
    expect(count.frames.at(-1)!.state.finish).toEqual([18, 20]);
  });
  it("도는 일은 제 층 줄 맨 앞에 그려지고, 끝 단계는 같은 그림에 정리만 더한다", () => {
    for (const s of [short, game, count]) {
      for (const f of s.frames)
        if (f.state.running !== null)
          expect(f.state.queues[f.state.level[f.state.running]][0]).toBe(f.state.running);
      const [a, b] = s.frames.slice(-2);
      expect({ ...b.state, summary: false }).toEqual(a.state);
    }
  });
});
