import { describe, expect, it } from "vitest";
import { run } from "../write-skew/oncall";
import { AGAIN, LIMIT, RESEND, retry, scenarios } from "./frames";

describe("CASE-644 실패한 트랜잭션 다시 하기", () => {
  it("고치기만 다시 보내면 오류 없이 0명이 된다", () => {
    const states = run("watch", RESEND);
    expect(states.at(-3)!.sides.T2.phase).toBe("failed");
    expect(states.at(-1)!.sides.T2).toMatchObject({ phase: "done", count: 2 });
    expect(states.at(-1)!.onCall).toBe(0);
  });

  it("처음부터 다시 하면 1명을 세고 남는다", () => {
    const states = run("watch", AGAIN);
    expect(states.at(-2)!.sides.T2.count).toBe(1);
    expect(states.at(-1)!).toMatchObject({ onCall: 1, over: true });
  });

  it("쉬는 길이는 두 배씩 늘고, 상한을 채우면 그만둔다", () => {
    const always = retry(() => "failed").at(-1)!;
    expect(always.tries).toHaveLength(LIMIT);
    expect(always.rests).toEqual([1, 2, 4]);
    expect(retry(() => "ok").at(-1)).toMatchObject({ tries: ["ok"], rests: [] });
  });

  it("단계 수", () => {
    expect(scenarios("ko").map((s) => s.frames.length)).toEqual([4, 4, 6]);
  });
});
