import { describe as suite, expect, it } from "vitest";
import { VALUES, run, scenarios } from "./frames";

suite("불변식: 있다면 이 안에 있다 (CASE-547)", () => {
  it("바른 규칙은 있는 값을 모두 찾고, 바퀴마다 약속을 지킨다", () => {
    VALUES.forEach((key, at) => {
      const rounds = run("right", key);
      expect(rounds.at(-1)!.answer).toBe(at);
      for (const r of rounds) expect(r.lo <= at && at <= r.hi).toBe(true);
    });
    expect(run("right", 52).map((r) => [r.lo, r.hi, r.mid])).toEqual([
      [0, 7, null],
      [4, 7, 3],
      [6, 7, 5],
      [6, 7, 6],
    ]);
  });

  it("없는 값이면 lo 가 hi 를 지나친 뒤 없다고 답한다", () => {
    for (const key of [1, 10, 23, 45, 99]) {
      const last = run("right", key).at(-1)!;
      expect(last.answer).toBe(-1);
      expect(last.lo).toBe(last.hi + 1);
    }
  });

  it("lo 를 mid 로 두면 6번과 7번이 남은 채 끝나지 않는다", () => {
    const rounds = run("stuck", 67, 50);
    expect(rounds).toHaveLength(51);
    expect(rounds.at(-1)).toMatchObject({ lo: 6, hi: 7, mid: 6, answer: null });
    expect(rounds[3]).toMatchObject({ lo: 6, hi: 7 });
  });

  it("실수를 넣어도 여덟 값 가운데 다섯, 넷은 제대로 찾는다", () => {
    const finds = (way: "stuck" | "early") =>
      VALUES.filter((key, at) => run(way, key, 50).at(-1)!.answer === at);
    expect(finds("stuck")).toEqual([4, 9, 22, 40, 52]);
    expect(finds("early")).toEqual([9, 22, 40, 52]);
  });

  it("한 칸 남았을 때 멈추면 마지막 칸의 67 을 없다고 답한다", () => {
    const rounds = run("early", 67);
    expect(rounds.at(-1)).toMatchObject({ lo: 7, hi: 7, answer: -1 });
    expect(VALUES[7]).toBe(67);
    expect(scenarios("ko")[2].frames).toHaveLength(4);
  });
});
