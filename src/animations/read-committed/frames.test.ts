import { describe, expect, it } from "vitest";
import { scenarios } from "./frames";
import { added, answerText, run } from "./photo";

const states = (i: number) => scenarios("ko")[i].frames.map((f) => f.state);

describe("CASE-638 READ COMMITTED: 문장마다 새 스냅숏", () => {
  it("같은 줄의 답은 100, 100, 150 이고 스냅숏은 세 장이다", () => {
    const last = states(0).at(-1)!;
    expect(last.answers.map((a) => a.A)).toEqual([100, 100, 150]);
    expect(last.shot).toBe(3);
  });

  it("확정 전 값은 스냅숏에 들어오지 않는다", () => {
    const second = states(0)[3];
    expect(second.draft).toEqual({ A: 150 });
    expect(second.photo).toEqual({ A: 100 });
  });

  it("따로 읽은 두 계좌의 합은 140, 확정된 값의 합은 줄곧 100 이다", () => {
    expect(added(states(1).at(-1)!)).toBe(140);
    for (const s of states(1)) expect(s.committed.X + s.committed.Y).toBe(100);
  });

  it("한 문장에서 둘 다 읽으면 합이 100 이다", () => {
    const last = run("two", "statement", [
      { who: "T2", do: "draft", change: { X: 10, Y: 90 } },
      { who: "T2", do: "commit" },
      { who: "T1", do: "read" },
    ]).at(-1)!;
    expect(last.answers).toEqual([{ X: 10, Y: 90 }]);
  });

  it("줄을 세면 2건 7시간 다음에 3건 8시간이다", () => {
    expect(
      states(2)
        .at(-1)!
        .answers.map((a) => answerText("tasks", a, true)),
    ).toEqual(["2건 7시간", "3건 8시간"]);
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([6, 5, 5]);
  });
});
